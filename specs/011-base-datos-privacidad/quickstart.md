# Quickstart: Base de datos y privacidad

## Requisitos previos

- MySQL 8.0+ con `cafe_itsh` (desarrollo) y `cafe_itsh_test` (pruebas).
- `backend/.env` con `DATABASE_URL`, `DATABASE_URL_TEST`, `JWT_SECRET` y `PRIVACIDAD_AVISO_VERSION`.

## Respaldo (antes de cualquier cambio)

```powershell
& "C:\mysql-9.7.2-winx64\bin\mysqldump.exe" -u cafe_admin -p -h 127.0.0.1 -P 3306 --default-character-set=utf8mb4 --single-transaction --no-tablespaces --skip-masking-policies --skip-column-statistics --result-file="C:\cafeITSH\backup-antes-privacidad.sql" cafe_itsh
```

> El cliente pedirá la contraseña localmente; no se escribe en el comando ni se versiona.

## Aplicar migraciones

```powershell
cd backend
npm.cmd run migrate
```

`006_privacidad.sql` es idempotente y no inserta datos demo.

## Poblar solo desarrollo (opcional)

```powershell
npm.cmd run seed:dev
```

Nunca se ejecuta si `NODE_ENV=production`.

## Pruebas

```powershell
cd backend
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run test:integration
```

```powershell
cd frontend
npm.cmd test
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
```

## Retención

```powershell
cd backend
npm.cmd run retencion
npm.cmd run retencion -- --confirm --revisor="Nombre de quien revisó"
```

Sin `--confirm` solo imprime candidatos. Los plazos se configuran en `.env`.

## Verificación manual de BD

```powershell
& "C:\mysql-9.7.2-winx64\bin\mysql.exe" -u cafe_admin -p -h 127.0.0.1 -P 3306 cafe_itsh < backend\scripts\verificar-bd.sql
```

## Privacidad en la UI

1. Registrar un usuario: debe aparecer el checkbox **Acepto el Aviso de Privacidad**.
2. No debe existir ningún checkbox de promociones.
3. Iniciar sesión y consultar `/api/privacidad/exportar` y `DELETE /api/privacidad/mios`.
