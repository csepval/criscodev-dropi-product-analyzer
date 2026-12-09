# Lecciones Aprendidas e Incidentes

| Campo | Valor |
| :--- | :--- |
| Proyecto | `criscodev-dropi-product-analyzer` |
| Estado | Línea base inicial |
| Última actualización | `2026-12-09` |
| Responsable | CrisCodev (autor declarado en `package.json`) |
| Versión CPM | `1.0.0` |

## 1. Registro de Incidentes y Gotchas

| Fecha | Síntoma | Causa verificada | Estado |
| --- | --- | --- | --- |
| 2026-12-09 | TypeScript falla en la evaluación ejecutada en navegador | `tsconfig.json` declara ES2022 sin biblioteca DOM | Pendiente |
| 2026-12-09 | TypeScript rechaza leer `message` de la respuesta de Pancocos | El tipo inferido en ese punto es `{}` | Pendiente |
| 2026-12-09 | CPM detectó credenciales en una URL de ejemplo | La plantilla contenía usuario y contraseña en `DATABASE_URL` | Corregido con una variable vacía |
| 2026-12-09 | Un test puede cambiar los archivos del catálogo o de despacho | Las suites llaman a servicios que persisten en `src/data/` | Reproducir sobre copia aislada |

## 2. Detalle Técnico de Lecciones Relevantes

Reproducir los errores del compilador con `npm exec -- tsc --noEmit` y verificar ambos servicios tras corregir sus tipos. Para pruebas con datos locales, usar una copia del código y los JSON versionados de prueba. La validación de CPM tiene un alcance separado de la compilación.

Git agrupa directorios nuevos en su estado breve. El validador solicita archivos sin seguimiento individualmente para reconocer los documentos nuevos de CPM.

## Referencias y evidencias

| Evidencia / Archivo | Tipo | Descripción |
| :--- | :--- | :--- |
| `tsconfig.json` | Hecho verificado | Bibliotecas y modo estricto |
| `src/services/chatgptMarketPricesService.ts` | Hecho verificado | Referencias DOM en un callback de navegador |
| `src/services/pancocosPublishService.ts` | Hecho verificado | Acceso a message de respuesta HTTP |
| `tests/shipping_rates.test.ts` | Hecho verificado | Escrituras en servicios de despacho |

## Criterios de calidad

- [x] Afirmaciones respaldadas por las evidencias citadas.
- [x] Pendientes y límites de verificación explícitos donde aplican.
- [x] Fecha y metadatos de inicialización registrados.
