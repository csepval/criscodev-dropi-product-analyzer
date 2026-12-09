---
name: cpm-audit
description: >-
  Use this skill when auditing the quality, freshness, structural completeness,
  cross-references, and secret hygiene of CrisCodev Project Memory in a repository.
---

# CPM Audit — Auditoría de Memoria y Vigencia

Verifica el cumplimiento integral del estándar CPM y detecta deriva entre el código y `docs/knowledge/`.

## Pasos

1. **Ejecutar validación automatizada**:
   - Corre `node scripts/validate.mjs --format json`.
   - Analiza todos los errores y advertencias reportados (documentos faltantes, estructura, placeholders, referencias inválidas, secretos, cambios sin documentación).
2. **Revisar vigencia y coherencia contra el código**:
   - Verifica las fechas `Última actualización` en `docs/knowledge/*.md` respecto a los commits recientes (`git log -n 10 --oneline`).
   - Contrasta `DATABASE.md` contra el esquema real (ej. `prisma/schema.prisma`), `INTEGRATIONS.md` contra `.env.example`, `DEPLOYMENT.md` contra `package.json` y `.github/workflows/`, y `CURRENT_STATE.md` contra el estado real.
3. **Verificar configuración y herramientas CPM**:
   - Revisa `.cpm.json`, `VERSION` (si existe) y `.agents/hooks.json`.
   - Comprueba que los archivos administrados mantengan compatibilidad y que no existan secretos ni transcripts almacenados.
4. **Emitir reporte estructurado**:
   - Agrupa los hallazgos en **Críticos (Errores)**, **Advertencias** y **Mejoras recomendadas**, indicando archivo, línea o regla y acción concreta para resolver cada punto.

## Restricciones

- La auditoría es de solo lectura salvo que el usuario solicite corregir los hallazgos explícitamente.
- Enmascara cualquier fragmento sospechoso si reportas un posible secreto.
