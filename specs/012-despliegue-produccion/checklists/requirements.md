# Checklist: Requisitos de la spec 012

## Documentación y seguridad

- [x] Spec 012 creada con 6 fases y 6 correcciones.
- [x] Plan revisado con compuertas A–E antes de migrar o desplegar.
- [x] Research confirma versión real de `mysql2@3.24.5` y prohibición de `acquireTimeout`.
- [x] Quickstart documenta verificación de compilados, credenciales y respaldo sin imprimir secretos.
- [x] No se han ejecutado migraciones, seeds, despliegues ni escrituras en producción.
- [x] Compilados verificados: `backend/dist/server.js`, `backend/dist/db/migrate.js`, `frontend/dist/index.html`.
- [ ] Credenciales verificadas por forma/permisos, sin secretos en logs/docs.
- [ ] PITR/backup verificado antes de la primera migración.

## Hosting

- [ ] Un único servicio de Railway sirve API y SPA.
- [ ] `/api/health` verifica MySQL sin exponer detalles internos.
- [ ] Rutas SPA recargan desde el mismo dominio.
- [ ] `/api/*` inexistente conserva 404 uniforme.
- [ ] Cookies de producción `httpOnly`, `sameSite=lax`, `secure`.
- [ ] Configuración por dashboard; sin `railway.json` ni `.railway/`.

## Base de datos

- [ ] `cafe_itsh_prod` creada con `utf8mb4_unicode_ci`.
- [ ] Usuario de ejecución con DML y usuario de migración con DDL/DML separados.
- [ ] `DATABASE_URL` y `DATABASE_URL_MIGRACION` apuntan a usuarios distintos.
- [ ] Opciones mysql2 válidas para `3.24.5`.
- [ ] Solo migraciones `001`, `002`, `004`, `006`.
- [ ] Seeds de desarrollo nunca ejecutados en producción.
- [ ] 15 tablas verificadas y checksums coherentes.

## Pruebas y evidencia

- [x] Smoke de producción read-only.
- [x] Integración rechaza ejecutarse contra producción.
- [ ] Backend: test, typecheck, build e integración en verde.
- [ ] Frontend: lint, typecheck, test y build en verde.
- [ ] Sin dependencias npm nuevas.
- [ ] Sin secretos, PII ni stack traces en logs/respuestas.
- [ ] Documentación y sprints actualizados con evidencia real.

## Bloqueadores externos

- [ ] Responsable del tratamiento recibido y documentado.
- [ ] Correo y domicilio de contacto recibidos y documentados.
- [ ] Revisión jurídica del Aviso completada.
- [ ] Publicación final autorizada solo tras datos legales reales.
