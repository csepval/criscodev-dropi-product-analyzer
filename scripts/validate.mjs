#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const DEFAULT_KNOWLEDGE_FILES = [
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

const DEFAULT_SKILLS = [
  "cpm-init",
  "cpm-sync",
  "cpm-audit",
  "cpm-handover",
  "cpm-resume",
  "cpm-update"
];

const DEFAULT_EXCLUSIONS = [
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

const INTERNAL_DOC_DIFF_EXCLUSIONS = [
  ".cpm.json",
  "VERSION",
  "README.md",
  "AGENTS.md",
  ".gitignore",
  ".agents/**",
  ".github/**"
];

const SEMVER_REGEX = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

function parseArgs(argv) {
  const options = {
    root: process.cwd(),
    base: "",
    format: "text",
    strict: false,
    quiet: false,
    checkLastCommit: false
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--root" && argv[i + 1]) {
      options.root = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === "--base" && argv[i + 1]) {
      options.base = argv[i + 1];
      i += 1;
    } else if (arg === "--format" && argv[i + 1]) {
      options.format = argv[i + 1].toLowerCase();
      i += 1;
    } else if (arg === "--strict") {
      options.strict = true;
    } else if (arg === "--quiet") {
      options.quiet = true;
    } else if (arg === "--check-last-commit") {
      options.checkLastCommit = true;
    }
  }
  return options;
}

function addFinding(findings, severity, code, file, message, line = null) {
  findings.push({ severity, code, file, line, message });
}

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

function matchesAnyPattern(relPath, patterns) {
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

function stripFencedCodeBlocks(markdown) {
  const lines = markdown.split(/\r?\n/);
  const result = [];
  let inFence = false;
  let fenceChar = "";

  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = marker;
        result.push({ lineNumber: idx + 1, text: "", inCode: true });
        continue;
      }
      if (marker === fenceChar) {
        inFence = false;
        fenceChar = "";
        result.push({ lineNumber: idx + 1, text: "", inCode: true });
        continue;
      }
    }
    result.push({ lineNumber: idx + 1, text: inFence ? "" : line, inCode: inFence });
  }
  return result;
}

function stripInlineCode(text) {
  return text.replace(/`[^`]+`/g, "");
}

function validateConfig(rootDir, findings) {
  const configPath = path.join(rootDir, ".cpm.json");
  if (!fs.existsSync(configPath)) {
    addFinding(findings, "error", "CONFIG_MISSING", ".cpm.json", "Falta el archivo de configuración .cpm.json.");
    return null;
  }

  let config = null;
  try {
    config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  } catch (err) {
    addFinding(findings, "error", "CONFIG_INVALID_JSON", ".cpm.json", `JSON inválido en .cpm.json: ${err.message}`);
    return null;
  }

  if (typeof config.cpmVersion !== "string" || !SEMVER_REGEX.test(config.cpmVersion)) {
    addFinding(findings, "error", "CONFIG_INVALID_SEMVER", ".cpm.json", "El campo cpmVersion debe usar versionamiento semántico válido (ej. 1.0.0).");
  }

  const versionFilePath = path.join(rootDir, "VERSION");
  if (fs.existsSync(versionFilePath)) {
    const fileVersion = fs.readFileSync(versionFilePath, "utf8").trim();
    if (!SEMVER_REGEX.test(fileVersion)) {
      addFinding(findings, "error", "VERSION_INVALID_SEMVER", "VERSION", "El archivo VERSION no contiene un semver válido.");
    } else if (config.cpmVersion && fileVersion !== config.cpmVersion) {
      addFinding(findings, "error", "VERSION_MISMATCH", ".cpm.json", `cpmVersion (${config.cpmVersion}) no coincide con VERSION (${fileVersion}).`);
    }
  }

  if (typeof config.initialized !== "boolean") {
    addFinding(findings, "error", "CONFIG_INITIALIZED_TYPE", ".cpm.json", "El campo initialized debe ser booleano.");
  }

  return config;
}

function validateAgentsMd(rootDir, findings) {
  const agentsPath = path.join(rootDir, "AGENTS.md");
  if (!fs.existsSync(agentsPath)) {
    addFinding(findings, "error", "AGENTS_MISSING", "AGENTS.md", "Falta AGENTS.md en la raíz del proyecto.");
    return;
  }
  const content = fs.readFileSync(agentsPath, "utf8");
  if (!content.includes("<!-- CPM:START") || !content.includes("<!-- CPM:END -->")) {
    addFinding(findings, "error", "AGENTS_BLOCK_MISSING", "AGENTS.md", "AGENTS.md debe contener los marcadores <!-- CPM:START ... --> y <!-- CPM:END -->.");
  }
  if (Buffer.byteLength(content, "utf8") > 24000) {
    addFinding(findings, "warning", "AGENTS_SIZE_LIMIT", "AGENTS.md", "AGENTS.md supera los 24,000 bytes recomendados por Antigravity.");
  }
}

function validateHooksAndSkills(rootDir, findings) {
  const hooksJsonPath = path.join(rootDir, ".agents/hooks.json");
  if (!fs.existsSync(hooksJsonPath)) {
    addFinding(findings, "error", "HOOKS_MISSING", ".agents/hooks.json", "Falta .agents/hooks.json.");
  } else {
    try {
      const hooksObj = JSON.parse(fs.readFileSync(hooksJsonPath, "utf8"));
      if (!hooksObj || typeof hooksObj !== "object" || Array.isArray(hooksObj)) {
        addFinding(findings, "error", "HOOKS_INVALID_SCHEMA", ".agents/hooks.json", "hooks.json debe ser un objeto JSON.");
      }
    } catch (err) {
      addFinding(findings, "error", "HOOKS_INVALID_JSON", ".agents/hooks.json", `JSON inválido en hooks.json: ${err.message}`);
    }
  }

  const requiredHookScripts = [
    ".agents/hooks/cpm-hook-lib.mjs",
    ".agents/hooks/cpm-session-start.mjs",
    ".agents/hooks/cpm-post-tool.mjs",
    ".agents/hooks/cpm-stop.mjs"
  ];
  for (const hookScript of requiredHookScripts) {
    if (!fs.existsSync(path.join(rootDir, hookScript))) {
      addFinding(findings, "error", "HOOK_SCRIPT_MISSING", hookScript, `Falta el script de hook ${hookScript}.`);
    }
  }

  for (const skill of DEFAULT_SKILLS) {
    const skillRel = `.agents/skills/${skill}/SKILL.md`;
    const skillAbs = path.join(rootDir, skillRel);
    if (!fs.existsSync(skillAbs)) {
      addFinding(findings, "error", "SKILL_MISSING", skillRel, `Falta la skill obligatoria ${skill}.`);
      continue;
    }
    const content = fs.readFileSync(skillAbs, "utf8");
    const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!fmMatch) {
      addFinding(findings, "error", "SKILL_FRONTMATTER_MISSING", skillRel, "Falta frontmatter YAML válido en SKILL.md.");
      continue;
    }
    const fm = fmMatch[1];
    if (!/^name:\s*\S+/m.test(fm) || !/^description:\s*\S+/m.test(fm)) {
      addFinding(findings, "error", "SKILL_FRONTMATTER_FIELDS", skillRel, "El frontmatter debe incluir name y description.");
    }
  }
}

function validateKnowledgeDocuments(rootDir, config, options, findings) {
  const requiredDocs = Array.isArray(config?.knowledgeFiles) && config.knowledgeFiles.length > 0
    ? config.knowledgeFiles
    : DEFAULT_KNOWLEDGE_FILES;

  const isTemplate = config?.role === "template";
  const isInitialized = config?.initialized === true;
  const level = config?.validation?.level || "standard";
  const failPlaceholders = options.strict
    ? true
    : (config?.validation?.failOnPlaceholdersWhenInitialized !== false && level !== "relaxed");

  for (const relDoc of requiredDocs) {
    const absDoc = path.join(rootDir, relDoc);
    if (!fs.existsSync(absDoc)) {
      addFinding(findings, "error", "DOC_MISSING", relDoc, `Falta el documento obligatorio ${relDoc}.`);
      continue;
    }

    const content = fs.readFileSync(absDoc, "utf8");
    const parsedLines = stripFencedCodeBlocks(content);

    // 1. Estructura mínima
    const hasTitle = /^#\s+\S+/m.test(content);
    const h2Matches = content.match(/^##\s+\S+/gm) || [];
    const hasLastUpdated = /Última actualización/i.test(content);
    const hasReferences = /^##\s+Referencias y evidencias/im.test(content);
    const hasQuality = /^##\s+Criterios de calidad/im.test(content);

    if (!hasTitle) {
      addFinding(findings, "error", "DOC_NO_TITLE", relDoc, "Falta encabezado principal (# Título).");
    }
    if (h2Matches.length < 2) {
      addFinding(findings, "error", "DOC_FEW_SECTIONS", relDoc, "Debe contener al menos dos secciones de nivel 2 (##).");
    }
    if (!hasLastUpdated) {
      addFinding(findings, "error", "DOC_NO_UPDATED_DATE", relDoc, "Falta el campo de metadatos 'Última actualización'.");
    }
    if (!hasReferences) {
      addFinding(findings, "error", "DOC_NO_REFERENCES_SECTION", relDoc, "Falta la sección '## Referencias y evidencias'.");
    }
    if (!hasQuality) {
      addFinding(findings, "error", "DOC_NO_QUALITY_SECTION", relDoc, "Falta la sección '## Criterios de calidad'.");
    }

    // 2. Placeholders pendientes (fuera de bloques de código)
    const placeholderHits = [];
    for (const entry of parsedLines) {
      if (entry.inCode || !entry.text) {
        continue;
      }
      // Ignorar la línea explicativa de instrucciones que menciona la sintaxis de placeholders.
      if (/No contiene placeholders|placeholders `\{\{/i.test(entry.text)) {
        continue;
      }
      const matches = entry.text.match(/\{\{[A-Z0-9_]+\}\}|\[PENDIENTE(?::[^\]]*)?\]/g);
      if (matches) {
        placeholderHits.push({ line: entry.lineNumber, count: matches.length, sample: matches[0] });
      }
    }

    if (placeholderHits.length > 0) {
      const total = placeholderHits.reduce((acc, item) => acc + item.count, 0);
      const firstLine = placeholderHits[0].line;
      let severity = "info";
      if (!isTemplate) {
        if (isInitialized) {
          severity = failPlaceholders ? "error" : "warning";
        } else {
          severity = "warning";
        }
      }
      addFinding(
        findings,
        severity,
        "DOC_PLACEHOLDERS",
        relDoc,
        `Se detectaron ${total} placeholder(s) pendiente(s) (ej. ${placeholderHits[0].sample}).`,
        firstLine
      );
    }
  }
}

function validateMarkdownReferences(rootDir, config, findings) {
  if (config?.validation?.failOnInvalidReferences === false) {
    return;
  }

  const docsToCheck = ["AGENTS.md"];
  const knowledgeDir = path.join(rootDir, "docs/knowledge");
  if (fs.existsSync(knowledgeDir)) {
    for (const file of fs.readdirSync(knowledgeDir)) {
      if (file.toLowerCase().endsWith(".md")) {
        docsToCheck.push(`docs/knowledge/${file}`);
      }
    }
  }

  const linkRegex = /!?\[[^\]]*\]\(([^)]+)\)/g;

  for (const relDoc of docsToCheck) {
    const absDoc = path.join(rootDir, relDoc);
    if (!fs.existsSync(absDoc)) {
      continue;
    }
    const content = fs.readFileSync(absDoc, "utf8");
    const lines = stripFencedCodeBlocks(content);

    for (const entry of lines) {
      if (entry.inCode || !entry.text) {
        continue;
      }
      const cleanLine = stripInlineCode(entry.text);
      let match;
      while ((match = linkRegex.exec(cleanLine)) !== null) {
        const rawTarget = match[1].trim().split(/\s+/)[0].replace(/^<|>$/g, "");
        if (
          !rawTarget ||
          rawTarget.startsWith("#") ||
          /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(rawTarget) ||
          rawTarget.includes("{{")
        ) {
          continue;
        }
        const targetPathOnly = rawTarget.split("#")[0].split("?")[0];
        if (!targetPathOnly) {
          continue;
        }
        const resolved = path.resolve(path.dirname(absDoc), targetPathOnly);
        if (!fs.existsSync(resolved)) {
          addFinding(
            findings,
            "error",
            "INVALID_REFERENCE",
            relDoc,
            `Referencia relativa inválida: '${rawTarget}' no existe en el repositorio.`,
            entry.lineNumber
          );
        }
      }
    }
  }
}

function maskSecret(value) {
  if (!value || value.length <= 8) {
    return "***";
  }
  return `${value.slice(0, 4)}...${value.slice(-3)}`;
}

function collectScannableFiles(rootDir, exclusions) {
  const results = [];
  const stack = [""];

  while (stack.length > 0) {
    const currentRel = stack.pop();
    const currentAbs = currentRel ? path.join(rootDir, currentRel) : rootDir;
    let entries = [];
    try {
      entries = fs.readdirSync(currentAbs, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      const rel = currentRel ? `${currentRel}/${entry.name}` : entry.name;
      const normalized = rel.replace(/\\/g, "/");
      if (entry.isDirectory()) {
        if (
          normalized === ".git" ||
          normalized === "node_modules" ||
          matchesAnyPattern(`${normalized}/x`, exclusions)
        ) {
          continue;
        }
        stack.push(normalized);
        continue;
      }

      if (!entry.isFile()) {
        continue;
      }
      if (normalized === "scripts/validate.mjs") {
        continue;
      }
      if (matchesAnyPattern(normalized, exclusions)) {
        continue;
      }
      if (entry.name.startsWith(".env") && entry.name !== ".env.example") {
        continue;
      }

      try {
        const stat = fs.statSync(path.join(rootDir, normalized));
        if (stat.size > 512 * 1024) {
          continue;
        }
      } catch {
        continue;
      }
      results.push(normalized);
    }
  }
  return results;
}

function scanSecrets(rootDir, config, findings) {
  if (config?.validation?.failOnSecrets === false) {
    return;
  }

  const exclusions = Array.isArray(config?.exclusions) ? config.exclusions : DEFAULT_EXCLUSIONS;
  const files = collectScannableFiles(rootDir, exclusions);

  const secretPatterns = [
    {
      code: "SECRET_PRIVATE_KEY",
      label: "Clave privada PEM detectada",
      regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/
    },
    {
      code: "SECRET_DB_URL",
      label: "Cadena de conexión con credenciales",
      regex: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^:\s/`'"]+:[^@\s/`'"]+@[^\s/`'"]+/i,
      ignore: (line) => /\b(user:pass|usuario:password|placeholder|example|ejemplo)\b/i.test(line)
    },
    {
      code: "SECRET_AWS_KEY",
      label: "Posible AWS Access Key ID",
      regex: /\bAKIA[0-9A-Z]{16}\b/
    },
    {
      code: "SECRET_GITHUB_TOKEN",
      label: "Posible token de GitHub",
      regex: /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/
    },
    {
      code: "SECRET_OPENAI_KEY",
      label: "Posible API key de OpenAI",
      regex: /\bsk-(?:proj-)?[A-Za-z0-9_-]{24,}\b/
    },
    {
      code: "SECRET_STRIPE_KEY",
      label: "Posible clave de Stripe",
      regex: /\b(?:sk_live|rk_live)_[A-Za-z0-9]{16,}\b/
    },
    {
      code: "SECRET_SLACK_TOKEN",
      label: "Posible token de Slack",
      regex: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/
    },
    {
      code: "SECRET_GOOGLE_API_KEY",
      label: "Posible API key de Google",
      regex: /\bAIza[0-9A-Za-z\-_]{30,}\b/
    },
    {
      code: "SECRET_AZURE_CONN",
      label: "Posible Azure Storage AccountKey",
      regex: /AccountKey=[A-Za-z0-9+/=]{24,}/
    },
    {
      code: "SECRET_HARDCODED_ASSIGNMENT",
      label: "Posible asignación literal de secreto",
      regex: /\b([A-Z0-9_]*(?:API_KEY|SECRET_KEY|CLIENT_SECRET|PRIVATE_KEY|PASSWORD|AUTH_TOKEN|ACCESS_TOKEN))\b\s*[:=]\s*["']([^"'\s]{12,})["']/,
      ignore: (line, match) => {
        const val = match[2] || "";
        return (
          val.includes("{{") ||
          val.includes("${") ||
          /^(your_|tu_|example|placeholder|changeme|dummy|test_|xxx+)/i.test(val) ||
          /process\.env/i.test(line)
        );
      }
    }
  ];

  for (const relFile of files) {
    let raw = "";
    try {
      raw = fs.readFileSync(path.join(rootDir, relFile), "utf8");
    } catch {
      continue;
    }
    if (raw.includes("\u0000")) {
      continue;
    }

    const lines = raw.split(/\r?\n/);
    for (let idx = 0; idx < lines.length; idx += 1) {
      const line = lines[idx];
      for (const rule of secretPatterns) {
        const match = line.match(rule.regex);
        if (!match) {
          continue;
        }
        if (typeof rule.ignore === "function" && rule.ignore(line, match)) {
          continue;
        }
        addFinding(
          findings,
          "error",
          rule.code,
          relFile,
          `${rule.label} (${maskSecret(match[0])}).`,
          idx + 1
        );
      }
    }
  }
}

function getChangedFiles(rootDir, options) {
  try {
    if (options.base) {
      const diffOut = execFileSync("git", ["-C", rootDir, "diff", "--name-only", `${options.base}...HEAD`], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"]
      });
      return diffOut.split(/\r?\n/).map((line) => line.trim().replace(/\\/g, "/")).filter(Boolean);
    }

    if (options.checkLastCommit) {
      const diffOut = execFileSync("git", ["-C", rootDir, "diff", "--name-only", "HEAD~1", "HEAD"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"]
      });
      return diffOut.split(/\r?\n/).map((line) => line.trim().replace(/\\/g, "/")).filter(Boolean);
    }

    const statusOut = execFileSync("git", ["-C", rootDir, "status", "--porcelain", "--untracked-files=all"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    });
    const dirty = [];
    for (const line of statusOut.split(/\r?\n/)) {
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
        dirty.push(rawPath.replace(/\\/g, "/"));
      }
    }
    return dirty;
  } catch {
    return [];
  }
}

function validateChangeSync(rootDir, config, options, findings) {
  if (!config || config.role === "template") {
    return;
  }
  if (config.validation?.warnOnCodeChangesWithoutDocs === false && !options.strict) {
    return;
  }

  const changed = getChangedFiles(rootDir, options);
  if (changed.length === 0) {
    return;
  }

  const exclusions = Array.isArray(config.exclusions) ? config.exclusions : DEFAULT_EXCLUSIONS;
  const docsChanged = changed.filter((file) => file.startsWith("docs/knowledge/") && file.endsWith(".md"));
  const relevantChanged = changed.filter(
    (file) =>
      !file.startsWith("docs/knowledge/") &&
      !matchesAnyPattern(file, exclusions) &&
      !matchesAnyPattern(file, INTERNAL_DOC_DIFF_EXCLUSIONS)
  );

  if (relevantChanged.length > 0 && docsChanged.length === 0) {
    const failOnDiff = options.strict || config.validation?.failOnCodeChangesWithoutDocs === true;
    const severity = failOnDiff ? "error" : "warning";
    const sample = relevantChanged.slice(0, 5).join(", ");
    addFinding(
      findings,
      severity,
      "CHANGES_WITHOUT_DOCS",
      "docs/knowledge/",
      `Se detectaron ${relevantChanged.length} archivo(s) relevante(s) modificados (${sample}) sin actualización en docs/knowledge/. Ejecuta cpm-sync.`
    );
  }
}

function printTextReport(findings, rootDir, config) {
  const errors = findings.filter((item) => item.severity === "error");
  const warnings = findings.filter((item) => item.severity === "warning");
  const infos = findings.filter((item) => item.severity === "info");

  console.log(`=== CrisCodev Project Memory Validator ===`);
  console.log(`Proyecto: ${rootDir}`);
  console.log(`Versión CPM: ${config?.cpmVersion || "desconocida"} | Rol: ${config?.role || "desconocido"} | Inicializado: ${Boolean(config?.initialized)}`);
  console.log(`Resumen: ${errors.length} error(es), ${warnings.length} advertencia(s), ${infos.length} nota(s)`);

  for (const finding of findings) {
    const loc = finding.line ? `${finding.file}:${finding.line}` : finding.file;
    console.log(`[${finding.severity.toUpperCase()}] (${finding.code}) ${loc} - ${finding.message}`);
  }
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const rootDir = options.root;
  const findings = [];

  const config = validateConfig(rootDir, findings);
  validateAgentsMd(rootDir, findings);
  validateHooksAndSkills(rootDir, findings);
  validateKnowledgeDocuments(rootDir, config, options, findings);
  validateMarkdownReferences(rootDir, config, findings);
  scanSecrets(rootDir, config, findings);
  validateChangeSync(rootDir, config, options, findings);

  const errorCount = findings.filter((item) => item.severity === "error").length;
  const warningCount = findings.filter((item) => item.severity === "warning").length;

  if (!options.quiet) {
    if (options.format === "json") {
      console.log(
        JSON.stringify(
          {
            root: rootDir,
            cpmVersion: config?.cpmVersion || null,
            role: config?.role || null,
            initialized: config?.initialized ?? null,
            summary: {
              errors: errorCount,
              warnings: warningCount,
              total: findings.length
            },
            findings
          },
          null,
          2
        )
      );
    } else {
      printTextReport(findings, rootDir, config);
    }
  }

  process.exit(errorCount > 0 ? 1 : 0);
}

main();
