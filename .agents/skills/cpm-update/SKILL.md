---
name: cpm-update
description: >-
  Use this skill when upgrading CrisCodev Project Memory (CPM) in a target repository
  from a newer version of csepval/criscodev-project-template without overwriting
  project knowledge.
---

# CPM Update — Actualización del Estándar

Actualiza los archivos administrados por CPM en un proyecto existente protegiendo todo el conocimiento propio del proyecto.

## Pasos

1. **Verificar versiones y rutas**:
   - Lee `VERSION` en el repositorio central `criscodev-project-template` y `"cpmVersion"` en el `.cpm.json` del proyecto destino.
   - Verifica que no haya cambios sin revisar críticos antes de actualizar.
2. **Simular la actualización (`DryRun`)**:
   - Ejecuta desde el repositorio central:
     `pwsh -File scripts/update.ps1 -TargetPath "<ruta-proyecto>" -DryRun`
   - Revisa el plan de cambios reportado: archivos actualizables (`UPDATE`), nuevos (`ADD`) y conflictos (`CONFLICT`).
   - Confirma que ningún archivo de conocimiento existente en `docs/knowledge/` será sobrescrito.
3. **Aplicar la actualización**:
   - Ejecuta `pwsh -File scripts/update.ps1 -TargetPath "<ruta-proyecto>"`.
   - Si el script reporta conflictos (exit code `2`) en archivos administrados editados localmente (`AGENTS.md`, `.agents/hooks.json`, skills o `validate.mjs`), compara manualmente las diferencias y resuélvelas antes de forzar cualquier reemplazo.
4. **Validar resultado**:
   - Ejecuta `node scripts/validate.mjs` dentro del proyecto destino.
   - Confirma `"cpmVersion"` actualizada en `.cpm.json` y ausencia de errores.

## Restricciones

- Nunca sobrescribas `docs/knowledge/*.md` existentes.
- No ejecutes `git commit` ni `git push` automáticamente tras actualizar.
