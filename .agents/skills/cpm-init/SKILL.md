---
name: cpm-init
description: >-
  Use this skill to initialize CrisCodev Project Memory (CPM) in a repository when
  .cpm.json has initialized set to false or when docs/knowledge/ still contains
  unpopulated templates.
---

# CPM Init — Inicialización de Memoria del Proyecto

Inicializa la base de conocimiento persistente del proyecto inspeccionando únicamente hechos verificables del repositorio actual.

## Pasos

1. **Verificar configuración**:
   - Lee `.cpm.json` y confirma si `"role"` es `"project"` o `"template"`.
   - Comprueba la existencia de los 11 archivos en `docs/knowledge/` y de `AGENTS.md`.
2. **Inspeccionar el repositorio real (sin inventar datos)**:
   - Revisa `package.json`, configuraciones (`astro.config.*`, `next.config.*`, `nest-cli.json`, `prisma/schema.prisma`, `.env.example`, `.github/workflows/*`), estructura de `src/` y `git log -n 10 --oneline` (si hay commits).
   - Nunca leas ni copies valores de archivos `.env`, `.env.local` o `.env.production`.
3. **Poblar las 11 plantillas de `docs/knowledge/`**:
   - Reemplaza los placeholders `{{PROJECT_NAME}}`, `{{LAST_UPDATED}}`, `{{OWNER}}`, `{{REPO_NAME}}`, `{{DEFAULT_BRANCH}}` y `[PENDIENTE: ...]`.
   - Completa cada documento respetando sus secciones normalizadas, tabla de `Referencias y evidencias` y `Criterios de calidad`.
   - Si un dato no puede verificarse en el repositorio, indícalo explícitamente como `No aplica` o `Supuesto / Por definir` (sin inventar historia).
4. **Actualizar `.cpm.json`**:
   - Cambia `"initialized": true`, actualiza `"project"` (`id`, `name`, `stack`) y `"updatedAt"` en formato ISO-8601 UTC.
5. **Validar**:
   - Ejecuta `node scripts/validate.mjs`.
   - Corrige cualquier error o placeholder pendiente reportado hasta obtener salida limpia (exit code `0`).

## Restricciones

- Prohibido guardar secretos, credenciales o URLs con contraseñas.
- Prohibido realizar `git commit` o `git push` sin autorización explícita.
