import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_KNOWLEDGE_FILES,
  loadCpmConfig,
  readHookInput,
  resolveWorkspaceRoot,
  writeHookOutput
} from "./cpm-hook-lib.mjs";

async function main() {
  const input = await readHookInput();
  const rootDir = resolveWorkspaceRoot(input);
  const config = loadCpmConfig(rootDir);

  if (!config || config.hooks?.enabled === false || config.hooks?.sessionStart === false) {
    writeHookOutput({});
    return;
  }

  const requiredDocs = Array.isArray(config.knowledgeFiles) && config.knowledgeFiles.length > 0
    ? config.knowledgeFiles
    : DEFAULT_KNOWLEDGE_FILES;

  const missingDocs = requiredDocs.filter((relPath) => !fs.existsSync(path.join(rootDir, relPath)));
  const hasAgentsMd = fs.existsSync(path.join(rootDir, "AGENTS.md"));

  if (config.role === "template" && missingDocs.length === 0 && hasAgentsMd) {
    writeHookOutput({});
    return;
  }

  if (!hasAgentsMd || missingDocs.length > 0) {
    const missingSummary = [
      ...(hasAgentsMd ? [] : ["AGENTS.md"]),
      ...missingDocs
    ].slice(0, 5).join(", ");
    writeHookOutput({
      injectSteps: [
        {
          systemMessage: {
            systemMessage: `[CPM] Memoria incompleta en este proyecto (faltan: ${missingSummary}). Ejecuta cpm-init o revisa la instalación antes de realizar cambios significativos.`
          }
        }
      ]
    });
    return;
  }

  if (config.initialized === false) {
    writeHookOutput({
      injectSteps: [
        {
          systemMessage: {
            systemMessage: "[CPM] La memoria del proyecto (.cpm.json) aún tiene initialized=false. Ejecuta la skill cpm-init para poblar docs/knowledge/ con hechos verificados antes de implementar cambios significativos."
          }
        }
      ]
    });
    return;
  }

  writeHookOutput({
    injectSteps: [
      {
        systemMessage: {
          systemMessage: "[CPM] Memoria activa. Antes de modificar código relevante, consulta docs/knowledge/CURRENT_STATE.md, HANDOVER.md y los documentos del área afectada (o usa cpm-resume)."
        }
      }
    ]
  });
}

main().catch(() => {
  writeHookOutput({});
});
