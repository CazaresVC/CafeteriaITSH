# Quickstart: Despliegue a producción (Sprint 12)

## Estado permitido en este momento

Código e imagen verificados localmente: `cafe-itsh:local` con Node 22.13.1, health/SPA en verde y pruebas unitarias, de integración y de build en verde. **No ejecutar migraciones, seeds ni despliegues contra producción** hasta completar y aprobar formalmente las compuertas A–E de `plan.md`.

## Requisitos

- Node.js 22.13.1 (fijado en el `Dockerfile`).
- MySQL 8 en Railway, privado, con `cafe_itsh_prod` en `utf8mb4_unicode_ci`.
- Repo desplegado desde GitHub en un único servicio de Railway.
- Acceso al dashboard de Railway para Deploy, Variables, Networking y Backups; el Build se resuelve con el `Dockerfile`.

## 1. Verificación local de documentos

Revisar que existan:

```powershell
Get-Item specs\012-despliegue-produccion\spec.md,
        specs\012-despliegue-produccion\plan.md,
        specs\012-despliegue-produccion\research.md,
        specs\012-despliegue-produccion\tasks.md,
        specs\012-despliegue-produccion\checklists\requirements.md
```

## 2. Verificación de compilados y Gate E (después de implementar el código)

```powershell
cd backend
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run test:integration

cd ..\frontend
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

`test:integration` exige `DATABASE_URL_TEST` y debe rechazar cualquier base de producción. Si falta alguno, se detiene el proceso.

Comprobar salidas:

```powershell
Get-Item ..\backend\dist\server.js,
         ..\backend\dist\db\migrate.js,
         dist\index.html
```

Si falta alguno, se detiene el proceso.

## 3. Verificación segura de credenciales

Ejecutar solo inspección de forma; **no imprime contraseñas**:

```powershell
$app = [uri]$env:DATABASE_URL
$mig = [uri]$env:DATABASE_URL_MIGRACION

[pscustomobject]@{
  AppHost = $app.Host
  AppPuerto = $app.Port
  AppBD = $app.AbsolutePath.Trim('/')
  AppUsuario = ($app.UserInfo -split ':')[0]
  MigHost = $mig.Host
  MigPuerto = $mig.Port
  MigBD = $mig.AbsolutePath.Trim('/')
  MigUsuario = ($mig.UserInfo -split ':')[0]
  Distintos = $app.UserInfo -ne $mig.UserInfo
}
```

Criterios:

- `AppBD` y `MigBD` deben ser `cafe_itsh_prod`.
- `AppUsuario` debe ser el usuario DML (`cafe_app`).
- `MigUsuario` debe ser el usuario DDL/DML (`cafe_migrate`).
- `Distintos` debe ser `True`.
- `JWT_SECRET` debe existir y ser largo/aleatorio; no se muestra.
- `CORS_ORIGIN` debe ser el dominio HTTPS definitivo.

## 4. Verificación de respaldo/PITR

En Railway:

1. Abrir servicio MySQL → pestaña **Backups**.
2. Confirmar que PITR está activo.
3. Confirmar bucket `MySQL-PITR` y variables `BINLOG_ARCHIVE_*`.
4. Registrar fecha/hora del respaldo base en `Docs/operacion/backups.md`.
5. No migrar si PITR fue activado después de la primera migración sin respaldo verificable.

## 5. Imagen Docker y configuración en Railway

El `Dockerfile` de la raíz sustituye al Build Command del dashboard: construye `backend/dist`,
`frontend/dist` y copia solo `001`, `002`, `004` y `006` de `database/migrations/`. No incluye
seeds ni archivos `.env`; `.dockerignore` excluye secretos, `node_modules`, `dist`, respaldos y
documentación.

Verificación local (Docker Desktop; el CLI está fuera del `PATH`):

```powershell
$env:PATH = 'C:\Users\Viane\AppData\Local\Programs\DockerDesktop\resources\bin;' + $env:PATH
$docker = 'C:\Users\Viane\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe'
& $docker build -t cafe-itsh:local .
& $docker run --rm --entrypoint sh cafe-itsh:local -c 'ls backend/dist/server.js backend/dist/db/migrate.js frontend/dist/index.html database/migrations; test ! -e backend/.env && echo SIN_SECRETOS'
```

Para probar el arranque se crean red y contenedor MySQL **nuevos** y descartables, sin tocar
contenedores existentes; se inyectan `DATABASE_URL` hacia `cafe_itsh_test`, `JWT_SECRET` y
`CORS_ORIGIN`, y se comprueban `/api/health`, `/` y un 404 de `/api`. El usuario `cafe_test` de
`backups.md` solo tiene grant desde `127.0.0.1`, por lo que no sirve desde otro contenedor.

Configuración en Railway (dashboard):

- **Build**: imagen desde el `Dockerfile` de la raíz; sin Build Command ni `railway.json` ni `.railway/`.
- **Pre-Deploy Command**: `node backend/dist/db/migrate.js`
- **Start Command**: `node backend/dist/server.js` (o el `CMD` de la imagen)
- **Healthcheck Path**: `/api/health`
- **Puerto**: Railway proporciona `PORT`; la app y el HEALTHCHECK leen esa variable. `EXPOSE 3000` es solo metadato informativo y no fija el puerto de ejecución; la imagen declara `PORT=3000` únicamente como valor por defecto.
- **Variables**: `NODE_ENV=production`, `PORT`, `DATABASE_URL`, `DATABASE_URL_MIGRACION`, `JWT_SECRET`, `CORS_ORIGIN`, `PRIVACIDAD_AVISO_VERSION=v1.0`, variables de pool/timeouts y notificaciones opcionales.
- Si aparece una migración `007_*.sql`, actualizar la whitelist del `Dockerfile` antes de desplegar.

## 6. Migración controlada

Solo tras Gates A–E:

1. Ejecutar deploy; el Pre-deploy aplica las cuatro migraciones.
2. Verificar logs: `001`, `002`, `004`, `006` en orden o ya aplicadas.
3. Verificar 15 tablas y checksums con `backend/scripts/verificar-bd.sql`.
4. Confirmar 0 seeds demo y 0 datos `ITS-DEMO-0001`.

## 7. Smoke de producción sin escritura

```powershell
cd backend
node scripts\smoke-produccion.mjs
```

Con variable opcional:

```powershell
$env:API_URL = "https://<dominio-definitivo>"
node scripts\smoke-produccion.mjs
```

El smoke solo debe consultar health, raíz HTML y un asset. No debe iniciar sesión, registrar usuarios ni crear pedidos.

## 8. Cierre

- Registrar evidencia en `Docs/sprints.md`.
- Actualizar `Docs/qa/inventario-pruebas.md` y `specs/010-quality-assurance/tasks.md`.
- Mantener `PENDIENTE` en responsable, correo, domicilio y revisión jurídica hasta información real.
