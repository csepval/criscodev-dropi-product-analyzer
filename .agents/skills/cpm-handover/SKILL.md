---
name: cpm-handover
description: >-
  Use this skill before ending a work session, switching machines or environments,
  or handing off a project to update HANDOVER.md and CURRENT_STATE.md cleanly.
---

# CPM Handover — Preparación de Traspaso

Prepara la memoria del proyecto para que otro desarrollador o agente retome el trabajo sin perder contexto ni depender de transcripts.

## Pasos

1. **Recolectar estado objetivo del repositorio**:
   - Ejecuta `git branch --show-current`, `git status --short` y `git log -n 5 --oneline` (si existen commits).
   - Identifica pruebas/validaciones ejecutadas recientemente y su alcance exacto.
2. **Actualizar `docs/knowledge/CURRENT_STATE.md`**:
   - Registra funcionalidades completadas, trabajo en curso, validaciones recientes y riesgos abiertos.
   - Actualiza la fecha `Última actualización`.
3. **Actualizar `docs/knowledge/HANDOVER.md`**:
   - Completa `Punto de Reanudación Inmediata` (rama, último commit, estado del working tree y siguiente paso concreto).
   - Lista tareas en curso/pendientes con archivos clave y comandos esenciales de arranque.
   - Documenta advertencias críticas de entorno o bloqueos sin incluir valores de `.env`.
4. **Validar higiene y consistencia**:
   - Ejecuta `node scripts/validate.mjs`.
   - Confirma ausencia de secretos, referencias rotas y placeholders sin resolver en `HANDOVER.md` y `CURRENT_STATE.md`.

## Restricciones

- Prohibido copiar conversaciones, prompts del usuario o transcripts completos en `HANDOVER.md`.
- Prohibido realizar commits o pushes automáticos sin autorización.
