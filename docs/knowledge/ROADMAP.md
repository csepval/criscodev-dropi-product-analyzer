# Hoja de Ruta (Roadmap)

| Campo | Valor |
| :--- | :--- |
| Proyecto | `criscodev-dropi-product-analyzer` |
| Estado | Línea base inicial |
| Última actualización | `2026-12-09` |
| Responsable | CrisCodev (autor declarado en `package.json`) |
| Versión CPM | `1.0.0` |

## 1. Horizonte Corto (Inmediato)

| Prioridad propuesta | Pendiente | Criterio de cierre |
| --- | --- | --- |
| Alta | Revisar acceso a API mutante antes de exponerla | Permisos y CORS verificados con usuarios autorizados y no autorizados |
| Alta | Recuperar línea base TypeScript | `tsc --noEmit` con código 0 |
| Media | Aislar e integrar las pruebas en CI | Suites reproducibles sin tocar datos de trabajo, ejecutadas junto con CPM |

## 2. Horizonte Mediano y Deuda Técnica

Definir estrategia de lint y versiones reproducibles de dependencias. Verificar migraciones, persistencia y publicación externa en un ambiente de prueba. Revisar la precedencia del enrutamiento en métodos POST de zonas y validar la experiencia web de extremo a extremo. Prioridades y fechas por definir con el responsable.

## 3. Hitos Completados Recientemente

El historial local registra las etapas 1 y 2 en `0ab571c` y la incorporación de análisis de mercado, administración de IA y publicador de productos en `d83f3d6`. El 9 de diciembre se documentó la línea base CPM.

## Referencias y evidencias

| Evidencia / Archivo | Tipo | Descripción |
| :--- | :--- | :--- |
| `docs/knowledge/CURRENT_STATE.md` | Hecho verificado | Resultados y riesgos observados |
| `src/server.ts` | Hecho verificado | Despacho y rutas mutantes |
| `.github/workflows/cpm-check.yml` | Hecho verificado | Alcance actual del workflow |

## Criterios de calidad

- [x] Afirmaciones respaldadas por las evidencias citadas.
- [x] Pendientes y límites de verificación explícitos donde aplican.
- [x] Fecha y metadatos de inicialización registrados.
