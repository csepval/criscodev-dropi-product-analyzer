# Estado Actual del Proyecto

| Campo | Valor |
| :--- | :--- |
| Proyecto | `criscodev-dropi-product-analyzer` |
| Estado | Línea base inicial |
| Última actualización | `2026-12-09` |
| Responsable | CrisCodev (autor declarado en `package.json`) |
| Versión CPM | `1.0.0` |

## 1. Resumen Operativo

Línea base del 9 de diciembre de 2026 en Windows con Node.js 24.11.0, npm 11.6.2 y TypeScript 5.9.3. Git inició en `main` y su referencia local `origin/main`, ambas en `d83f3d6`. No había modificaciones en archivos versionados. Ya existían sin seguimiento `.agents/`, `.cpm.json`, `.github/`, `AGENTS.md`, `docs/` y `scripts/validate.mjs`.

## 2. Funcionalidades Implementadas vs Pendientes

| Funcionalidad | Verificación |
| --- | --- |
| Catálogo, filtros e historial | Chequeo de servicios aprobado en modo JSON |
| Despacho, zonas y comunas | 14 pruebas aprobadas |
| Rentabilidad, variantes, simulaciones y Excel | 22 pruebas aprobadas |
| PostgreSQL, login asistido, IA y publicación | Código inspeccionado. Ejecución con servicios reales por verificar |

## 3. Validaciones Recientes

| Validación | Resultado | Alcance |
| --- | --- | --- |
| Build | Sin script | La aplicación arranca TypeScript con TSX |
| `tsc --noEmit` | Falló, código 1 | Siete diagnósticos. Seis por tipos DOM y tipos derivados en `chatgptMarketPricesService.ts` (483–495) y uno al leer `message` en `pancocosPublishService.ts` (219) |
| Linter | Sin configuración identificada | Sin script ni dependencia de lint declarada |
| `npm test` | Aprobado, código 0 | Chequeo de servicios y 36 pruebas en copia temporal con JSON versionados, sin configuración de credenciales ni conexión PostgreSQL |
| `node scripts/validate.mjs` | Aprobado, código 0 | Estructura, referencias y patrones de secretos en el alcance CPM |

## 4. Riesgos y Bloqueos Activos

| ID | Riesgo | Impacto | Pendiente |
| --- | --- | --- | --- |
| RISK-001 | API mutante sin autorización general observada y con CORS abierto | Alto | Verificar controles antes de exponerla |
| RISK-002 | El compilador falla aunque las suites con TSX pasan | Medio | Corregir tipos e incorporar el compilador a CI |
| RISK-003 | Las pruebas persisten JSON en el árbol de ejecución | Medio | Automatizar el aislamiento de datos |
| RISK-004 | Persistencia PostgreSQL e integraciones externas pendientes de validación | Medio | Probar en entorno separado |
| RISK-005 | Creación, edición y borrado de zonas declaran el mismo path para POST en ese orden | Medio | Verificar precedencia del router |
| RISK-006 | La publicación guarda primero en Pancocos. Si falla Fulfillment, responde 502 con el guardado confirmado | Medio | Verificar reintentos y consistencia de la respuesta parcial |

## Referencias y evidencias

| Evidencia / Archivo | Tipo | Descripción |
| :--- | :--- | :--- |
| `package.json` | Hecho verificado | Scripts disponibles |
| `tsconfig.json` | Hecho verificado | Configuración de TypeScript |
| `scripts/verify_services.ts` | Hecho verificado | Chequeo de servicios |
| `tests/shipping_rates.test.ts` | Hecho verificado | Suite de despacho |
| `tests/profitability.test.ts` | Hecho verificado | Suite de rentabilidad |
| `src/server.ts` | Hecho verificado | API, CORS y publicación |
| `scripts/validate.mjs` | Hecho verificado | Validador CPM |

## Criterios de calidad

- [x] Afirmaciones respaldadas por las evidencias citadas.
- [x] Pendientes y límites de verificación explícitos donde aplican.
- [x] Fecha y metadatos de inicialización registrados.
