# Registro de Decisiones Arquitectónicas (ADR)

| Campo | Valor |
| :--- | :--- |
| Proyecto | `criscodev-dropi-product-analyzer` |
| Estado | Línea base inicial |
| Última actualización | `2026-12-09` |
| Responsable | CrisCodev (autor declarado en `package.json`) |
| Versión CPM | `1.0.0` |

## Índice de Decisiones

| ID | Fecha de registro | Título | Estado |
| --- | --- | --- | --- |
| ADR-001 | 2026-12-09 | Adoptar CPM v1.0.0 | Aplicado |
| ADR-002 | 2026-12-09 | Mantener modo PostgreSQL y respaldo JSON | Implementación existente |

## Plantilla de Decisión

### ADR-001 — Adoptar CPM v1.0.0

- **Contexto**. El proyecto ya tenía la configuración y las plantillas CPM instaladas.
- **Decisión**. Completar la memoria local y habilitar la validación de documentos inicializados.
- **Alternativa considerada**. Mantener las plantillas y apoyarse solo en el README.
- **Consecuencia**. Once documentos verificables y un comando autónomo de validación.

### ADR-002 — Mantener modo PostgreSQL y respaldo JSON

- **Contexto**. El conector consulta disponibilidad de PostgreSQL y los servicios pueden operar con almacenamiento local.
- **Decisión observada**. Mantener la persistencia SQL con ruta local de respaldo.
- **Alternativa para comparar**. Requerir PostgreSQL para cada ejecución. Fecha original y deliberación histórica por definir.
- **Consecuencia**. Se puede probar el modo local sin base. La ruta PostgreSQL requiere verificación independiente.

## Referencias y evidencias

| Evidencia / Archivo | Tipo | Descripción |
| :--- | :--- | :--- |
| `.cpm.json` | Hecho verificado | Configuración CPM |
| `src/lib/db.ts` | Hecho verificado | Detección de disponibilidad |
| `src/services/dropiDb.ts` | Hecho verificado | Persistencia alternativa |

## Criterios de calidad

- [x] Afirmaciones respaldadas por las evidencias citadas.
- [x] Pendientes y límites de verificación explícitos donde aplican.
- [x] Fecha y metadatos de inicialización registrados.
