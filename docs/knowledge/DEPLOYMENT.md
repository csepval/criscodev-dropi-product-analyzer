# Despliegue, Build y Operación

| Campo | Valor |
| :--- | :--- |
| Proyecto | `criscodev-dropi-product-analyzer` |
| Estado | Línea base inicial |
| Última actualización | `2026-12-09` |
| Responsable | CrisCodev (autor declarado en `package.json`) |
| Versión CPM | `1.0.0` |

## 1. Requisitos y Entorno Local

La línea base usó Node.js 24.11.0 y npm 11.6.2 en Windows. GitHub Actions fija Node.js 22 para CPM. Versión mínima de ejecución de la aplicación por definir. PostgreSQL puede sustituirse por persistencia JSON en flujos soportados. Python se usa para el importador.

## 2. Comandos de Build, Prueba y Validación

| Propósito | Comando | Alcance |
| --- | --- | --- |
| Instalar | `npm install` | El lockfile npm está ignorado |
| Arrancar | `npm start` o `npm run dev` | Servidor HTTP con TSX, puerto 3005 por defecto |
| Comprobar TypeScript | `npm exec -- tsc --noEmit` | El proyecto carece de script build |
| Linter | No aplica | Sin script ni configuración identificada |
| Pruebas | `npm test` | Chequeo de servicios, despacho y rentabilidad |
| Suites selectivas | `npm run test:shipping`, `npm run test:profitability` | Ejecutar con datos aislados |
| Migrar | `npm run migrate` | SQL de PostgreSQL del analizador |
| CPM | `node scripts/validate.mjs` | Validación de estructura, referencias y patrones de secretos |

## 3. Entornos y Plataformas de Despliegue

Se verificó el arranque configurado para ambiente local. Hosting, URL canónica, staging y producción por definir. El workflow CPM se configura para push y pull request a `main`, `develop` y `developer`, además de ejecución manual. Ejecuta CPM en Ubuntu. La presencia del workflow local no acredita su publicación ni instalación remota.

## 4. Verificación Post-Despliegue y Rollback

Procedimiento operativo por definir. Para una futura verificación, comprobar la raíz, catálogo y la persistencia configurada, y acordar recuperación de versión y datos antes de un despliegue con migraciones.

## Referencias y evidencias

| Evidencia / Archivo | Tipo | Descripción |
| :--- | :--- | :--- |
| `package.json` | Hecho verificado | Scripts npm |
| `.github/workflows/cpm-check.yml` | Hecho verificado | Workflow de validación CPM |
| `README.md` | Hecho verificado | Inicio local |
| `.gitignore` | Hecho verificado | Exclusión del lockfile |

## Criterios de calidad

- [x] Afirmaciones respaldadas por las evidencias citadas.
- [x] Pendientes y límites de verificación explícitos donde aplican.
- [x] Fecha y metadatos de inicialización registrados.
