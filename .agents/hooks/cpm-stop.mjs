import crypto from "node:crypto";
import {
  getFileMtimeMs,
  getGitDirtyPaths,
  isKnowledgeFile,
  isRelevantCodeOrConfigChange,
  loadCpmConfig,
  loadSessionState,
  readHookInput,
  resolveWorkspaceRoot,
  saveSessionState,
  writeHookOutput
} from "./cpm-hook-lib.mjs";

function allowStop() {
  writeHookOutput({ decision: "allow" });
}

async function main() {
  const input = await readHookInput();
  const rootDir = resolveWorkspaceRoot(input);
  const config = loadCpmConfig(rootDir);

  if (!config || config.hooks?.enabled === false || config.hooks?.stopGuard === false) {
    allowStop();
    return;
  }

  // En el repositorio plantilla central nunca se fuerza sincronización de proyecto.
  if (config.role === "template") {
    allowStop();
    return;
  }

  // Solo intervenir en cierres normales de turno para evitar ciclos en errores o cancelaciones.
  if (input.terminationReason && input.terminationReason !== "NO_TOOL_CALL") {
    allowStop();
    return;
  }

  // Guardia nativa de Antigravity contra bucles en Stop.
  if (input.continuationActive === true) {
    allowStop();
    return;
  }

  const state = loadSessionState(rootDir, input.conversationId);
  const maxPrompts = Number.isInteger(config.hooks?.maxPromptsPerSession)
    ? config.hooks.maxPromptsPerSession
    : 2;

  if (state.promptCount >= maxPrompts) {
    allowStop();
    return;
  }

  const dirtyPaths = getGitDirtyPaths(rootDir);
  const relevantMap = new Map();
  const knowledgeMap = new Map();

  for (const [relPath, mtime] of Object.entries(state.relevantChanges)) {
    if (isRelevantCodeOrConfigChange(relPath, config)) {
      relevantMap.set(relPath, Number(mtime) || 0);
    }
  }
  for (const [relPath, mtime] of Object.entries(state.knowledgeUpdates)) {
    if (isKnowledgeFile(relPath)) {
      knowledgeMap.set(relPath, Number(mtime) || 0);
    }
  }

  for (const dirtyPath of dirtyPaths) {
    const mtime = getFileMtimeMs(rootDir, dirtyPath);
    if (isKnowledgeFile(dirtyPath)) {
      const prev = knowledgeMap.get(dirtyPath) || 0;
      knowledgeMap.set(dirtyPath, Math.max(prev, mtime));
    } else if (isRelevantCodeOrConfigChange(dirtyPath, config)) {
      const prev = relevantMap.get(dirtyPath) || 0;
      relevantMap.set(dirtyPath, Math.max(prev, mtime));
    }
  }

  if (relevantMap.size === 0) {
    allowStop();
    return;
  }

  const latestRelevantMtime = Math.max(...relevantMap.values());
  const latestKnowledgeMtime = knowledgeMap.size > 0 ? Math.max(...knowledgeMap.values()) : 0;

  // Si ya se actualizó algún documento de conocimiento después o junto al último cambio, permitir cierre.
  if (knowledgeMap.size > 0 && latestKnowledgeMtime >= latestRelevantMtime) {
    allowStop();
    return;
  }

  const sortedRelevant = [...relevantMap.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const fingerprint = crypto
    .createHash("sha256")
    .update(sortedRelevant.map(([file, mtime]) => `${file}:${mtime}`).join("|"))
    .digest("hex");

  if (fingerprint === state.lastPromptedFingerprint) {
    allowStop();
    return;
  }

  state.lastPromptedFingerprint = fingerprint;
  state.promptCount += 1;
  saveSessionState(rootDir, input.conversationId, state);

  const previewFiles = sortedRelevant.slice(0, 5).map(([file]) => file).join(", ");
  const extraCount = sortedRelevant.length > 5 ? ` (+${sortedRelevant.length - 5} más)` : "";

  writeHookOutput({
    decision: "continue",
    reason: `[CPM] Se detectaron cambios relevantes (${previewFiles}${extraCount}) sin actualización asociada en docs/knowledge/. Ejecuta cpm-sync para actualizar únicamente los documentos afectados (o verifica con node scripts/validate.mjs) antes de finalizar.`
  });
}

main().catch(() => {
  allowStop();
});
