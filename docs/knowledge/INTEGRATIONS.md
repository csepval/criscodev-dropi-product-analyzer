# Integraciones y Variables de Entorno

| Campo | Valor |
| :--- | :--- |
| Proyecto | `criscodev-dropi-product-analyzer` |
| Estado | Línea base inicial |
| Última actualización | `2026-12-09` |
| Responsable | CrisCodev (autor declarado en `package.json`) |
| Versión CPM | `1.0.0` |

## 1. Servicios Externos e Integraciones

| Servicio | Propósito | Acceso | Evidencia |
| --- | --- | --- | --- |
| Dropi Chile | Buscar e importar catálogo | HTTP con token y login asistido | `dropiApi.ts`, importador Python |
| ChatGPT y Copilot | Precios de mercado y análisis | Perfiles persistentes de navegador mediante Playwright | Servicios ChatGPT y Copilot |
| Pancocos | Consultar unidades de negocio y publicar hacia Shopify mediante Fulfillment | PostgreSQL separado y HTTP hacia Fulfillment | `pancocosDb.ts`, `pancocosPublishService.ts` |

## 2. Webhooks Entrantes y Salientes

No se identificaron rutas de webhook en el router. La publicación remota es una solicitud HTTP iniciada por el operador.

## 3. Catálogo de Variables de Entorno (Sin Valores Reales)

| Variable | Uso | Requisito |
| --- | --- | --- |
| `PORT`, `NODE_ENV` | Puerto HTTP y comportamiento de conexión | Opcionales, puerto por defecto 3005 |
| `DATABASE_URL` | Conexión al PostgreSQL del analizador | Necesaria para conexión por URL |
| `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Alternativa a la URL | `POSTGRES_HOST` activa esta alternativa |
| `DROPI_TOKEN`, `DROPI_INTEGRATION_TOKEN` | Credencial Dropi para el CLI Python | Alternativas al parámetro de token y al archivo de conexión |
| `PANCOCOS_DATABASE_URL` | Pool PostgreSQL de Pancocos | Requerida para acceso directo |
| `PANCOCOS_FULFILLMENT_URL`, `GATEWAY_INTERNAL_SECRET` | Destino HTTP y autenticación interna | Dependencias de publicación remota |

Guardar credenciales y perfiles de navegador fuera de la memoria. La plantilla de entorno cubre el analizador y el token Dropi. Las variables adicionales se verificaron en el código. Los perfiles locales de navegador se excluyen del escaneo CPM y Git los ignora.

## Referencias y evidencias

| Evidencia / Archivo | Tipo | Descripción |
| :--- | :--- | :--- |
| `.env.example` | Hecho verificado | Variables de ejemplo sin credenciales de base en la URL |
| `importer/dropi_importer.py` | Hecho verificado | Resolución del token |
| `src/services/chatgptMarketPricesService.ts` | Hecho verificado | Cotización asistida |
| `src/services/copilotService.ts` | Hecho verificado | Análisis asistido |
| `src/services/pancocosPublishService.ts` | Hecho verificado | Publicación HTTP y SQL |

## Criterios de calidad

- [x] Afirmaciones respaldadas por las evidencias citadas.
- [x] Pendientes y límites de verificación explícitos donde aplican.
- [x] Fecha y metadatos de inicialización registrados.
