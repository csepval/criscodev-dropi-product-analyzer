# Arquitectura del Sistema

| Campo | Valor |
| :--- | :--- |
| Proyecto | `criscodev-dropi-product-analyzer` |
| Estado | Línea base inicial |
| Última actualización | `2026-12-09` |
| Responsable | CrisCodev (autor declarado en `package.json`) |
| Versión CPM | `1.0.0` |

## 1. Visión Topológica y Diagrama

```text
Panel HTML → servidor HTTP Node.js → servicios de catálogo, despacho y rentabilidad
                                    → PostgreSQL / archivos JSON
                                    → Dropi, sesiones de navegador, Pancocos
                                    → exportaciones Excel
Importador Python → Dropi
```

## 2. Estructura de Módulos y Directorios

| Ruta | Responsabilidad |
| --- | --- |
| `public/index.html` | Panel servido en la raíz |
| `src/server.ts` | Enrutamiento por método y pathname, respuestas JSON y descargas |
| `src/services/` | Dominio, integraciones y generación de Excel |
| `src/lib/` | Conexiones PostgreSQL del analizador y Pancocos |
| `src/data/` | Datos JSON locales y perfiles de navegador |
| `importer/dropi_importer.py` | CLI independiente de importación |

## 3. Contratos, Endpoints y Flujos Críticos

| Contrato | Entrada y salida |
| --- | --- |
| `GET /`, `GET /api/products`, `GET /api/jobs` | Panel, catálogo filtrable e historial de importación |
| `POST /api/dropi/search`, `POST /api/dropi/import` | Búsqueda remota e importación al catálogo |
| `POST /api/shipping/estimate` | Estimación de tarifa de despacho |
| `POST /api/profitability/evaluate-product`, `POST /api/profitability/evaluate-batch` | Evaluación individual y masiva |
| `GET /api/export`, `GET /api/profitability/export` | Descarga Excel |
| `POST /api/profitability/publish-product` | Guarda en PostgreSQL de Pancocos y publica en Shopify mediante Fulfillment. La segunda fase puede fallar con estado parcial |
| `POST /api/profitability/market-prices`, `POST /api/profitability/ai-analysis` | Consulta de precios y análisis asistido |

## 4. Seguridad, Autenticación y Límites Arquitectónicos

`/api/auth` gestiona la conexión a Dropi. El router inspeccionado carece de un control general de sesión o RBAC y devuelve CORS con origen comodín para API y preflight. Restringir exposición y revisar autorización de operaciones mutantes antes de un entorno compartido.

## Referencias y evidencias

| Evidencia / Archivo | Tipo | Descripción |
| :--- | :--- | :--- |
| `src/server.ts` | Hecho verificado | Router y cabeceras HTTP |
| `src/lib/pancocosDb.ts` | Hecho verificado | Pool separado para Pancocos |

## Criterios de calidad

- [x] Afirmaciones respaldadas por las evidencias citadas.
- [x] Pendientes y límites de verificación explícitos donde aplican.
- [x] Fecha y metadatos de inicialización registrados.
