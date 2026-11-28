# Implementation Plan: Base de datos y privacidad (Sprint 11)

**Branch**: `011-base-datos-privacidad` | **Date**: 2026-11-28 | **Spec**: `spec.md`

## Technical Context

- **Backend**: CommonJS, Express 4, TypeScript estricto, `mysql2/promise` + SQL parametrizado, `zod`, JWT en cookie httpOnly.
- **Frontend**: ESM, React 19, Vite, react-hook-form + zodResolver, TanStack Query, Tailwind v4.
- **Storage**: MySQL 8.0.46. `cafe_itsh` = desarrollo (datos reales locales); `cafe_itsh_test` = pruebas aisladas. Producción/Hosting → spec 012.
- **Tests**: Vitest (unitarias con `vi.mock` del pool; integración con BD real vía `DATABASE_URL_TEST`).
- **Constraints**: Constitución §8 (sin nuevas dependencias), respuestas camelCase, errores uniformes, sin PII en logs.

## Plan

1. **Compuerta 0 (usuario)**: BD `cafe_itsh_test` creada con cuenta `cafe_test` y `DATABASE_URL_TEST` en `.env`. Verificado.
2. **Respaldo**: `mysqldump` de `cafe_itsh` a `backup-antes-privacidad.sql` antes de cualquier cambio.
3. **Esquema**: `006_privacidad.sql` idempotente (columnas de consentimiento/anonimización, `consentimiento`, `auditoria_privacidad`, `transicion_rol`, `uq_platillo_nombre`).
4. **Seeds**: mover `003` y `005` a `database/seeds/desarrollo/`; `migrate.ts` solo aplica `migrations/*.sql`; `seed:dev` con guard de producción.
5. **Integración**: `setup.ts` carga dotenv antes de leer `DATABASE_URL_TEST`, siembra menú del día y limpia todas las filas creadas por la suite.
6. **Consentimiento**: esquema zod + transacción en `registrarCliente`; checkbox obligatorio en `Registro.tsx` (sin promociones).
7. **Privacidad API**: `/api/privacidad/exportar`, `/api/privacidad/mios` (anonimiza), `PATCH /api/privacidad/consentimiento`; contrato OpenAPI.
8. **Endurecimiento**: validación de pago dentro de transacción, fail-closed de ventana, `detalleError` fuera de respuestas.
9. **Retención**: `scripts/retencion.ts` con `--dry-run` por defecto y auditoría.
10. **Limpieza**: script SQL en desarrollo, solo tras respaldo y validación en test.
11. **Documentación**: docs de privacidad, retención, backup, sprints e inventario de pruebas.
12. **Verificación**: suites unitarias/integración, typecheck, lint, build, auditoría npm y script de verificación de BD.

## Decisiones

- Anonimización en lugar de borrado cuando existan FKs o relevancia fiscal.
- `PRIVACIDAD_RESPONSABLE_NOMBRE` / `PRIVACIDAD_RESPONSABLE_CORREO` quedan vacíos: **pendiente de confirmación**.
- Versión del Aviso por defecto `v1.0`, configurable en backend.
- No se crea ningún campo, tabla ni opción de promociones.

## Estructura de archivos

```
database/migrations/006_privacidad.sql
database/seeds/desarrollo/003_seed_usuarios.sql
database/seeds/desarrollo/005_seed_demo.sql
database/scripts/limpiar-datos-prueba.sql
backend/scripts/verificar-bd.sql
backend/scripts/retencion.ts
backend/src/services/privacidad.service.ts
backend/src/routes/privacidad.routes.ts
backend/src/controllers/privacidad.controller.ts
frontend/src/pages/Registro.tsx
specs/011-base-datos-privacidad/contracts/openapi.yaml
Docs/privacidad/*
Docs/operacion/backups.md
```
