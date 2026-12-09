# Reglas de Negocio

| Campo | Valor |
| :--- | :--- |
| Proyecto | `criscodev-dropi-product-analyzer` |
| Estado | Línea base inicial |
| Última actualización | `2026-12-09` |
| Responsable | CrisCodev (autor declarado en `package.json`) |
| Versión CPM | `1.0.0` |

## 1. Catálogo de Reglas Activas

| ID | Dominio | Regla | Implementación |
| --- | --- | --- | --- |
| BR-001 | Despacho | Una comuna admite una asignación a zona. El servicio rechaza duplicados en la asignación normal. | `assignCommunesToZone` |
| BR-002 | Despacho | Una comuna sin configuración y una zona que exige cotización tienen estados propios, sin costo estimado ficticio. | `getShippingEstimate` |
| BR-003 | Rentabilidad | Se distingue crédito fiscal válido, tratamiento sin crédito y precio proveedor informado neto o con IVA. | `evaluateZoneProfitability` |
| BR-004 | Rentabilidad | El margen se contrasta con el objetivo y el mínimo del perfil financiero. | `evaluateZoneProfitability` |
| BR-005 | Publicación | La publicación exige una unidad de negocio activa y precios de venta y proveedor mayores que cero. | `findActiveBusinessUnit` y ruta de publicación |

## 2. Detalle de Reglas Críticas

El cálculo incorpora despacho cobrado y costo estimado Dropi, comisión porcentual sobre el total cobrado, comisión fija, publicidad y reserva de devoluciones. La evaluación contempla variantes y precio mínimo rentable. La edición de tarifas conserva historial y una zona con referencias se desactiva al solicitar su eliminación.

## 3. Reglas Deprecadas o Reemplazadas

No se identificó un registro formal de reglas retiradas.

## Referencias y evidencias

| Evidencia / Archivo | Tipo | Descripción |
| :--- | :--- | :--- |
| `src/services/shippingRatesService.ts` | Hecho verificado | Asignaciones, vigencias y estimación |
| `src/services/profitabilityService.ts` | Hecho verificado | Cálculo y perfiles financieros |
| `tests/profitability.test.ts` | Hecho verificado | Casos tributarios, de margen y exportación |
| `src/server.ts` | Hecho verificado | Validación de la unidad de negocio |

## Criterios de calidad

- [x] Afirmaciones respaldadas por las evidencias citadas.
- [x] Pendientes y límites de verificación explícitos donde aplican.
- [x] Fecha y metadatos de inicialización registrados.
