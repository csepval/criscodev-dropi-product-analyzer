# Base de Datos y Modelo de Datos

| Campo | Valor |
| :--- | :--- |
| Proyecto | `criscodev-dropi-product-analyzer` |
| Estado | Línea base inicial |
| Última actualización | `2026-12-09` |
| Responsable | CrisCodev (autor declarado en `package.json`) |
| Versión CPM | `1.0.0` |

## 1. Motor y Estrategia de Acceso

PostgreSQL por medio de `pg.Pool` y SQL versionado en `migrations/`. El módulo usa datos locales en `src/data/` cuando la base del analizador no está disponible. Pancocos tiene un pool separado y su esquema queda fuera de estas migraciones. Versión y proveedor de la instancia por verificar.

## 2. Entidades y Tablas Principales

| Migración | Entidades | Claves y relaciones |
| --- | --- | --- |
| 001 | Proveedores, productos, variantes, historial, jobs, alertas, puntajes y conexión | `dropi_products.dropi_id` único, proveedor referenciado y variante única por producto e ID Dropi |
| 002 | Zonas, comunas, tarifas y auditoría | `commune_code` único, FK a zonas e índice único parcial para tarifa activa por zona |
| 003 | Perfiles financieros, rentabilidad de producto y por zona, ejecuciones y simulaciones | FK a producto, perfil o zona según entidad, con detalle por zona dependiente de la evaluación |

## 3. Transacciones, Concurrencia e Idempotencia

El inicializador de despacho usa `ON CONFLICT` para zonas, tarifas y comunas. La escritura directa en Pancocos usa una transacción con rollback en error y upserts para entidades del catálogo e inventario. Validar concurrencia del modo JSON y consistencia de operaciones mixtas en un entorno de prueba.

## 4. Comandos de Esquema y Migración

`npm run migrate` aplica cada archivo SQL ordenado por nombre. Si PostgreSQL es inaccesible, informa el modo JSON y sale con código 0. Verificar el resultado en la base destino antes de dar por aplicada una migración.

## Referencias y evidencias

| Evidencia / Archivo | Tipo | Descripción |
| :--- | :--- | :--- |
| `migrations/001_create_dropi_analyzer_tables.sql` | Hecho verificado | Catálogo e importación |
| `migrations/002_create_shipping_rates_tables.sql` | Hecho verificado | Despacho y tarifa activa |
| `migrations/003_create_profitability_tables.sql` | Hecho verificado | Rentabilidad y simulaciones |
| `scripts/run_migrations.ts` | Hecho verificado | Orden y manejo de base inaccesible |
| `src/services/pancocosPublishService.ts` | Hecho verificado | Transacción de publicación |

## Criterios de calidad

- [x] Afirmaciones respaldadas por las evidencias citadas.
- [x] Pendientes y límites de verificación explícitos donde aplican.
- [x] Fecha y metadatos de inicialización registrados.
