import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const DEFAULT_KNOWLEDGE_FILES = [
  "docs/knowledge/PROJECT_CONTEXT.md",
  "docs/knowledge/ARCHITECTURE.md",
  "docs/knowledge/BUSINESS_RULES.md",
  "docs/knowledge/DATABASE.md",
  "docs/knowledge/INTEGRATIONS.md",
  "docs/knowledge/DECISIONS.md",
  "docs/knowledge/LESSONS_LEARNED.md",
  "docs/knowledge/CURRENT_STATE.md",
  "docs/knowledge/ROADMAP.md",
  "docs/knowledge/DEPLOYMENT.md",
  "docs/knowledge/HANDOVER.md"
];

export const DEFAULT_EXCLUSIONS = [
  "node_modules/**",
  ".git/**",
  "dist/**",
  "build/**",
  ".next/**",
  ".astro/**",
  ".vercel/**",
  ".output/**",
  "coverage/**",
  "package-lock.json",
  "pnpm-lock.yaml",
  "yarn.lock",
  "*.lock",
  "*.png",
  "*.jpg",
  "*.jpeg",
  "*.webp",
  "*.svg",
  "*.ico",
  "*.pdf",
  "*.woff",
  "*.woff2"
];

const INTERNAL_NON_TRIGGER_PATHS = [
  ".cpm.json",
  "VERSION",
  "README.md",
  "AGENTS.md",
  ".gitignore",
  ".agents/**",
  ".github/**"
];

/**
 * Lee el payload JSON enviado por Antigravity en stdin sin propagar errores.
 */
export async function readHookInput() {
  try {
    const chunks = [];
    for await (const chunk of process.stdin) {
      chunks.push(chunk);
    }
    const raw = Buffer.concat(chunks).toString("utf8").trim();
    if (!raw) {
      return {};
    }
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

/**
 * Normaliza rutas relativas usando separador "/".
 */
export function toPosixRelative(rootDir, targetPath) {
  if (!targetPath || typeof targetPath !== "string") {
    return null;
  }
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.isAbsolute(targetPath)
    ? path.resolve(targetPath)
    : path.resolve(resolvedRoot, targetPath);

  const rel = path.relative(resolvedRoot, resolvedTarget);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) {
    return null;
  }
  return rel.split(path.sep).join("/");
}

/**
 * Determina el directorio raíz del proyecto a partir del payload del hook.
 */
export function resolveWorkspaceRoot(input) {
  const candidates = [];
  if (typeof input?.cwd === "string" && input.cwd.trim()) {
    candidates.push(input.cwd.trim());
  }
  if (Array.isArray(input?.workspacePaths) && typeof input.workspacePaths[0] === "string") {
    candidates.push(input.workspacePaths[0]);
  }
  // hooks.json vive en <root>/.agents/, por eso el padre de process.cwd() suele ser el root.
  candidates.push(path.resolve(process.cwd(), ".."));
  candidates.push(process.cwd());

  for (const candidate of candidates) {
    try {
      const resolved = path.resolve(candidate);
      if (fs.existsSync(path.join(resolved, ".cpm.json")) || fs.existsSync(path.join(resolved, ".git"))) {
        return resolved;
      }
    } catch {
      // Continuar con el siguiente candidato.
    }
  }
  return path.resolve(candidates[0]);
}

/**
 * Carga .cpm.json de forma segura. Retorna null si no existe o es inválido.
 */
export function loadCpmConfig(rootDir) {
  const configPath = path.join(rootDir, ".cpm.json");
  if (!fs.existsSync(configPath)) {
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(configPath, "utf8"));
  } catch {
    return null;
  }
}

/**
 * Convierte un patrón glob sencillo (*, **, ?) a RegExp sin dependencias externas.
 */
function globToRegex(pattern) {
  const normalized = String(pattern).replace(/\\/g, "/").trim();
  let regex = "^";
  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i];
    if (ch === "*") {
      const next = normalized[i + 1];
      if (next === "*") {
        const after = normalized[i + 2];
        if (after === "/") {
          regex += "(?:.*/)?";
          i += 2;
        } else {
          regex += ".*";
          i += 1;
        }
      } else {
        regex += "[^/]*";
      }
    } else if (ch === "?") {
      regex += "[^/]";
    } else if ("\\.^$+{}()|[]".includes(ch)) {
      regex += "\\" + ch;
    } else {
      regex += ch;
    }
  }
  regex += "$";
  return new RegExp(regex, "i");
}

export function matchesAnyPattern(relPath, patterns) {
  const clean = relPath.replace(/\\/g, "/");
  const base = path.posix.basename(clean);
  for (const pattern of patterns) {
    const regex = globToRegex(pattern);
    if (regex.test(clean) || (!pattern.includes("/") && regex.test(base))) {
      return true;
    }
  }
  return false;
}

export function isKnowledgeFile(relPath) {
  const clean = relPath.replace(/\\/g, "/");
  return clean.startsWith("docs/knowledge/") && clean.toLowerCase().endsWith(".md");
}

export function isRelevantCodeOrConfigChange(relPath, config) {
  const clean = relPath.replace(/\\/g, "/");
  if (isKnowledgeFile(clean)) {
    return false;
  }
  const exclusions = Array.isArray(config?.exclusions) ? config.exclusions : DEFAULT_EXCLUSIONS;
  if (matchesAnyPattern(clean, exclusions)) {
    return false;
  }
  if (matchesAnyPattern(clean, INTERNAL_NON_TRIGGER_PATHS)) {
    return false;
  }
  // Ignorar archivos de secretos locales si por accidente están en el árbol.
  if (path.posix.basename(clean).startsWith(".env") && path.posix.basename(clean) !== ".env.example") {
    return false;
  }
  return true;
}

/**
 * Obtiene rutas modificadas en el working tree via git status --porcelain.
 */
export function getGitDirtyPaths(rootDir) {
  try {
    const output = execFileSync("git", ["-C", rootDir, "status", "--porcelain"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    });
    const results = [];
    for (const line of output.split(/\r?\n/)) {
      if (!line || line.length < 4) {
        continue;
      }
      let rawPath = line.slice(3).trim();
      if (rawPath.includes(" -> ")) {
        rawPath = rawPath.split(" -> ").pop().trim();
      }
      if (rawPath.startsWith("\"") && rawPath.endsWith("\"")) {
        rawPath = rawPath.slice(1, -1);
      }
      if (rawPath) {
        results.push(rawPath.replace(/\\/g, "/"));
      }
    }
    return results;
  } catch {
    return [];
  }
}

export function getFileMtimeMs(rootDir, relPath) {
  try {
    const stat = fs.statSync(path.join(rootDir, relPath));
    return Math.round(stat.mtimeMs);
  } catch {
    return 0;
  }
}

/**
 * Ruta de estado efímero de sesión en os.tmpdir().
 * Almacena únicamente rutas relativas, mtimes y contadores (nunca transcripts ni secretos).
 */
export function getSessionStatePath(rootDir, conversationId) {
  const key = crypto
    .createHash("sha256")
    .update(`${path.resolve(rootDir)}::${conversationId || "default"}`)
    .digest("hex")
    .slice(0, 24);
  return path.join(os.tmpdir(), "criscodev-cpm-hooks", `${key}.json`);
}

export function loadSessionState(rootDir, conversationId) {
  const statePath = getSessionStatePath(rootDir, conversationId);
  const emptyState = {
    relevantChanges: {},
    knowledgeUpdates: {},
    lastPromptedFingerprint: "",
    promptCount: 0,
    updatedAt: ""
  };
  if (!fs.existsSync(statePath)) {
    return emptyState;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(statePath, "utf8"));
    return {
      relevantChanges: parsed.relevantChanges && typeof parsed.relevantChanges === "object" ? parsed.relevantChanges : {},
      knowledgeUpdates: parsed.knowledgeUpdates && typeof parsed.knowledgeUpdates === "object" ? parsed.knowledgeUpdates : {},
      lastPromptedFingerprint: typeof parsed.lastPromptedFingerprint === "string" ? parsed.lastPromptedFingerprint : "",
      promptCount: Number.isInteger(parsed.promptCount) ? parsed.promptCount : 0,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : ""
    };
  } catch {
    return emptyState;
  }
}

export function saveSessionState(rootDir, conversationId, state) {
  try {
    const statePath = getSessionStatePath(rootDir, conversationId);
    fs.mkdirSync(path.dirname(statePath), { recursive: true });
    const payload = {
      relevantChanges: state.relevantChanges || {},
      knowledgeUpdates: state.knowledgeUpdates || {},
      lastPromptedFingerprint: state.lastPromptedFingerprint || "",
      promptCount: Number.isInteger(state.promptCount) ? state.promptCount : 0,
      updatedAt: new Date().toISOString()
    };
    fs.writeFileSync(statePath, JSON.stringify(payload, null, 2), "utf8");
  } catch {
    // Fail-open: nunca bloquear al agente si el directorio temporal falla.
  }
}

export function writeHookOutput(payload) {
  process.stdout.write(JSON.stringify(payload || {}));
}
