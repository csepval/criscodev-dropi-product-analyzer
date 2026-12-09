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
  toPosixRelative,
  writeHookOutput
} from "./cpm-hook-lib.mjs";

function extractCandidatePaths(rootDir, toolCall) {
  const args = toolCall?.args && typeof toolCall.args === "object" ? toolCall.args : {};
  const rawTargets = [args.Path, args.TargetFile, args.path, args.targetFile].filter(
    (value) => typeof value === "string" && value.trim().length > 0
  );

  const paths = new Set();
  for (const raw of rawTargets) {
    const rel = toPosixRelative(rootDir, raw.trim());
    if (rel) {
      paths.add(rel);
    }
  }

  if (toolCall?.name === "run_command" || paths.size === 0) {
    for (const dirtyPath of getGitDirtyPaths(rootDir)) {
      paths.add(dirtyPath);
    }
  }
  return [...paths];
}

async function main() {
  const input = await readHookInput();
  const rootDir = resolveWorkspaceRoot(input);
  const config = loadCpmConfig(rootDir);

  if (!config || config.hooks?.enabled === false || config.hooks?.postToolUse === false) {
    writeHookOutput({});
    return;
  }

  const candidatePaths = extractCandidatePaths(rootDir, input.toolCall);
  if (candidatePaths.length === 0) {
    writeHookOutput({});
    return;
  }

  const state = loadSessionState(rootDir, input.conversationId);
  let changed = false;

  for (const relPath of candidatePaths) {
    const mtime = getFileMtimeMs(rootDir, relPath) || Date.now();
    if (isKnowledgeFile(relPath)) {
      if (state.knowledgeUpdates[relPath] !== mtime) {
        state.knowledgeUpdates[relPath] = mtime;
        changed = true;
      }
      continue;
    }

    if (isRelevantCodeOrConfigChange(relPath, config)) {
      if (state.relevantChanges[relPath] !== mtime) {
        state.relevantChanges[relPath] = mtime;
        changed = true;
      }
    }
  }

  if (changed) {
    saveSessionState(rootDir, input.conversationId, state);
  }

  writeHookOutput({});
}

main().catch(() => {
  writeHookOutput({});
});
