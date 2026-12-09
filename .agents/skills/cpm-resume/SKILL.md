---
name: cpm-resume
description: >-
  Use this skill at the start of a new session or when onboarding onto an existing
  repository to quickly reconstruct project context from docs/knowledge/ and Git state.
---

# CPM Resume — Recuperación de Contexto

Reconstruye rápidamente el contexto operativo del proyecto leyendo los archivos mínimos de memoria persistente.

## Pasos

1. **Inspeccionar estado base (solo lectura)**:
   - Lee `.cpm.json` y verifica versión CPM y `"initialized"`.
   - Ejecuta `git status --short`, `git branch --show-current` y `git log -n 5 --oneline` (si hay historial).
2. **Leer documentos esenciales en orden**:
   - `docs/knowledge/HANDOVER.md`
   - `docs/knowledge/CURRENT_STATE.md`
   - `docs/knowledge/PROJECT_CONTEXT.md`
3. **Cargar contexto específico bajo demanda**:
   - Si `.cpm.json` tiene `"initialized": false`, informa que falta inicializar con `cpm-init` antes de cambios mayores.
   - Solo si la nueva tarea del usuario toca base de datos, reglas, integraciones o deploy, lee el documento específico (`DATABASE.md`, `BUSINESS_RULES.md`, `INTEGRATIONS.md`, `DEPLOYMENT.md`).
4. **Presentar resumen ejecutivo**:
   - Resume en máximo 8-10 líneas: rama/estado Git, estado actual, último hito, bloqueos activos y siguiente acción recomendada antes de editar código.

## Restricciones

- No modifiques archivos durante `cpm-resume`.
- Distingue siempre hechos verificados en archivos/Git de supuestos.
