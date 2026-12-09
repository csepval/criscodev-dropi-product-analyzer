# Instrucciones de Proyecto para Agentes de IA

> Las reglas específicas de este repositorio pueden agregarse encima o debajo del bloque administrado por CrisCodev Project Memory (`CPM:START` / `CPM:END`). Los scripts de instalación y actualización preservan todo contenido fuera de esos marcadores.

<!-- CPM:START version="1.0.0" -->
## Estándar CrisCodev Project Memory (CPM v1.0.0)

Este repositorio utiliza **CrisCodev Project Memory (CPM)** para mantener conocimiento técnico persistente, verificable y portable entre agentes (Antigravity, Claude Code, Codex, Cursor, Copilot, Gemini CLI) y entornos.

### 1. Lectura Obligatoria Antes de Implementar

Antes de realizar cambios significativos en el código, configuración o infraestructura:

1. Verifica `.cpm.json`. Si `"initialized": false`, ejecuta la inicialización (`cpm-init` o siguiendo las instrucciones de `docs/knowledge/`).
2. Lee como mínimo:
   - `docs/knowledge/CURRENT_STATE.md`
   - `docs/knowledge/HANDOVER.md`
   - `docs/knowledge/PROJECT_CONTEXT.md`
3. Carga bajo demanda únicamente los documentos adicionales requeridos por la tarea (por ejemplo `DATABASE.md` si tocas esquema o migraciones; `BUSINESS_RULES.md` si tocas lógica de dominio).

### 2. Matriz de Impacto (Consulta y Actualización Selectiva)

Después de cada modificación significativa, actualiza **únicamente** los documentos afectados según el tipo de cambio. Nunca reescribas documentación no afectada ni modifiques código de negocio solo para satisfacer memoria.

| Tipo de cambio realizado | Documentos en `docs/knowledge/` a consultar y actualizar |
| :--- | :--- |
| Alcance, stack, actores o repositorios | `PROJECT_CONTEXT.md` |
| Módulos, endpoints, rutas SSR/API, auth/RBAC, CORS | `ARCHITECTURE.md` |
| Validaciones de dominio, precios, stock, permisos, flujos | `BUSINESS_RULES.md` |
| Esquema DB, migraciones, índices, transacciones, Neon/PG | `DATABASE.md` |
| APIs externas, webhooks, variables en `.env.example` | `INTEGRATIONS.md` |
| Elección de librerías, patrones o cambios estructurales | `DECISIONS.md` (formato ADR) |
| Bugs complejos resueltos, gotchas de Windows/CI/deploy | `LESSONS_LEARNED.md` |
| Estado de funcionalidades, pruebas recientes, riesgos | `CURRENT_STATE.md` |
| Nuevos hitos, prioridades o deuda técnica | `ROADMAP.md` |
| Scripts de build/test, CI/CD, Vercel/Azure, rollback | `DEPLOYMENT.md` |
| Cierre de sesión, pausa o cambio de ambiente | `HANDOVER.md` + `CURRENT_STATE.md` |

### 3. Reglas de Seguridad e Integridad

- **Cero secretos**: Nunca escribas API keys, contraseñas, tokens, certificados ni cadenas `postgresql://` con credenciales en `docs/knowledge/`, scripts o commits.
- **Sin transcripts completos**: Nunca almacenes conversaciones completas ni entradas privadas del usuario en la memoria del proyecto.
- **Hechos vs supuestos**: Documenta únicamente rutas, símbolos y resultados observados directamente. Todo supuesto o elemento pendiente debe quedar etiquetado explícitamente.
- **Control de cambios**: No ejecutes `git commit`, `git push` ni despliegues a Vercel/Azure sin autorización explícita del responsable.
- **Código legible**: Prioriza código claro, modular y mantenible sobre atajos crípticos.

### 4. Definition of Done (DoD)

Una tarea se considera terminada solo cuando se cumplen todos estos puntos:

1. **Implementación**: Código completo, legible y alineado con la arquitectura y reglas del proyecto.
2. **Pruebas y validación**: Tests/build del proyecto ejecutados y validación CPM aprobada (`node scripts/validate.mjs` sin errores).
3. **Seguridad**: Sin secretos expuestos, validaciones RBAC en servidor respetadas y exclusiones verificadas.
4. **Memoria sincronizada**: Documentos afectados en `docs/knowledge/` actualizados con fecha, evidencias y riesgos/pendientes.
5. **Listo para revisión**: Cambios limpios en el working tree, sin archivos temporales ni commits/pushes no autorizados.

### 5. Skills CPM Disponibles

- `cpm-init`: Inicializar `docs/knowledge/` y `.cpm.json` inspeccionando el proyecto real.
- `cpm-sync`: Detectar cambios recientes y actualizar solo los documentos afectados.
- `cpm-audit`: Auditar integridad, vigencia, referencias y secretos en la memoria.
- `cpm-handover`: Preparar `HANDOVER.md` y `CURRENT_STATE.md` para retomar en otro ambiente.
- `cpm-resume`: Recuperar contexto rápido al iniciar una nueva sesión sin depender de transcripts.
- `cpm-update`: Actualizar la versión de CPM instalada preservando el conocimiento propio.
<!-- CPM:END -->
