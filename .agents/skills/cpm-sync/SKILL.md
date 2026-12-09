---
name: cpm-sync
description: >-
  Use this skill after implementing code, database, infrastructure, or config changes
  to inspect modified files and selectively update only the affected documents in
  docs/knowledge/.
---

# CPM Sync — Sincronización Selectiva de Memoria

Sincroniza únicamente los documentos de `docs/knowledge/` afectados por los cambios recientes del proyecto.

## Pasos

1. **Detectar cambios reales**:
   - Ejecuta `git status --short` y revisa `git diff --stat` (o `git diff` en archivos clave) para identificar qué cambió realmente.
   - Si solo cambiaron archivos cubiertos por `exclusions` en `.cpm.json` o ajustes cosméticos sin impacto técnico/funcional, omite la actualización y registra que no hubo deriva documental.
2. **Mapear cambios a documentos afectados** (según la matriz de `AGENTS.md`):
   - Esquema / migraciones -> `DATABASE.md`
   - Lógica de dominio / validaciones / RBAC -> `BUSINESS_RULES.md`
   - Módulos / endpoints / auth / flujo -> `ARCHITECTURE.md`
   - APIs externas / webhooks / `.env.example` -> `INTEGRATIONS.md`
   - Decisiones técnicas relevantes -> `DECISIONS.md`
   - Incidentes o soluciones no triviales -> `LESSONS_LEARNED.md`
   - Scripts de build, CI/CD, deploy -> `DEPLOYMENT.md`
   - Estado general / tests ejecutados / riesgos -> `CURRENT_STATE.md`
   - Nuevos pendientes o hitos -> `ROADMAP.md`
3. **Actualizar solo lo necesario**:
   - Edita exclusivamente las secciones impactadas en los documentos correspondientes.
   - Actualiza `Última actualización` y agrega la evidencia exacta en `Referencias y evidencias`.
   - Preserva comentarios y contenido previo no relacionado.
4. **Validar**:
   - Ejecuta `node scripts/validate.mjs`.
   - Verifica `0` errores y confirma que no queden advertencias de cambios sin documentación ni secretos expuestos.

## Restricciones

- Nunca modifiques código de negocio solo para satisfacer un chequeo documental.
- Nunca reescribas documentos completos si solo cambió una sección puntual.
