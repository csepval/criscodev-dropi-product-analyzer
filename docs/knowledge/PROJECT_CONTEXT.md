# Contexto del Proyecto

| Campo | Valor |
| :--- | :--- |
| Proyecto | `criscodev-dropi-product-analyzer` |
| Estado | Línea base inicial |
| Última actualización | `2026-12-09` |
| Responsable | CrisCodev (autor declarado en `package.json`) |
| Versión CPM | `1.0.0` |

## 1. Resumen Ejecutivo

Analizador autónomo del catálogo de Dropi Chile. Permite buscar, importar, auditar y evaluar productos, estimar despacho y rentabilidad, y generar reportes Excel.

## 2. Alcance y Límites

El panel incluye consulta de precios de mercado, configuración de IA y publicación explícita hacia Pancocos. El estado de servicios externos y ambientes productivos queda por verificar.

## 3. Actores y Responsabilidades

| Actor | Responsabilidad | Canal |
| --- | --- | --- |
| Operador del panel | Gestionar catálogo, tarifas, perfiles, simulaciones y publicación | Panel web |
| Dropi Chile | Proveer datos de catálogo para búsqueda e importación | API |
| Pancocos | Proveer unidades de negocio y recibir productos publicados | PostgreSQL y HTTP |

## 4. Stack Tecnológico

TypeScript 5.x sobre Node.js con `tsx`, API con `node:http`, panel HTML y JavaScript sin framework, PostgreSQL mediante `pg` con respaldo JSON, ExcelJS para reportes, Playwright Core para sesiones de navegador y Python para el importador.

## 5. Repositorios y Entorno Relacionado

Repositorio `criscodev-dropi-product-analyzer`. La rama local sigue `origin/main` y `origin/HEAD` apunta a esa rama. Plataforma de hosting por definir.

## Referencias y evidencias

| Evidencia / Archivo | Tipo | Descripción |
| :--- | :--- | :--- |
| `package.json` | Hecho verificado | Identidad, autor declarado y dependencias |
| `README.md` | Hecho verificado | Alcance, arranque e importador |
| `public/index.html` | Hecho verificado | Panel web |

## Criterios de calidad

- [x] Afirmaciones respaldadas por las evidencias citadas.
- [x] Pendientes y límites de verificación explícitos donde aplican.
- [x] Fecha y metadatos de inicialización registrados.
