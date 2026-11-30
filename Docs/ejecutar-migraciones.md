# Cómo ejecutar los scripts de migración

Scripts SQL para crear y sembrar la base de datos del **Sistema de Pedidos Anticipados — Cafetería ITSH** en MySQL 8.0 o superior.

## Requisitos

- MySQL Server 8.0 o superior instalado y el servicio corriendo.
- Cliente `mysql` en el PATH (o usar la ruta completa, ver abajo).
- Base de datos `cafe_itsh` y usuario `cafe_admin` creados (ver abajo si aún no existen).

## Crear la base de datos y el usuario (una sola vez)

Conéctate como administrador (por ejemplo `root`) y ejecuta:

```sql
CREATE DATABASE IF NOT EXISTS cafe_itsh
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'cafe_admin'@'localhost' IDENTIFIED BY '<password-local>';
GRANT ALL PRIVILEGES ON cafe_itsh.* TO 'cafe_admin'@'localhost';
FLUSH PRIVILEGES;
```

> Elige `<password-local>` localmente y guárdalo solo en `backend/.env` dentro de `DATABASE_URL`; no lo versiones.

## Conexión

Los datos de acceso:

| Dato | Valor |
|------|-------|
| Servidor | `127.0.0.1:3306` |
| Base de datos | `cafe_itsh` |
| Usuario | `cafe_admin` |
| Charset | `utf8mb4` |

La contraseña se elige localmente y se inyecta por `DATABASE_URL`; su valor no se documenta ni se versiona.

## Ejecutar los scripts (en orden)

La forma recomendada y completa es el migrador de Node: aplica `001`, `002`, `004` y `006`, registra `migracion_aplicada` y compara checksums:

```powershell
cd backend
npm.cmd run migrate
```

La ejecución manual es la ruta histórica y debe aplicar los cuatro scripts en ese orden. La redirección `<` está disponible en **CMD**:

```cmd
mysql -u cafe_admin -p -h 127.0.0.1 -P 3306 cafe_itsh < database\migrations\001_crear_esquema.sql
mysql -u cafe_admin -p -h 127.0.0.1 -P 3306 cafe_itsh < database\migrations\002_seed_inicial.sql
mysql -u cafe_admin -p -h 127.0.0.1 -P 3306 cafe_itsh < database\migrations\004_notificaciones.sql
mysql -u cafe_admin -p -h 127.0.0.1 -P 3306 cafe_itsh < database\migrations\006_privacidad.sql
```

En **PowerShell** el `<` no existe, así que invoca CMD desde PowerShell (así se preservan los acentos UTF-8 del script):

```powershell
cmd /c "mysql -u cafe_admin -p -h 127.0.0.1 -P 3306 cafe_itsh < database\migrations\001_crear_esquema.sql"
cmd /c "mysql -u cafe_admin -p -h 127.0.0.1 -P 3306 cafe_itsh < database\migrations\002_seed_inicial.sql"
cmd /c "mysql -u cafe_admin -p -h 127.0.0.1 -P 3306 cafe_itsh < database\migrations\004_notificaciones.sql"
cmd /c "mysql -u cafe_admin -p -h 127.0.0.1 -P 3306 cafe_itsh < database\migrations\006_privacidad.sql"
```

> No uses `Get-Content ... | mysql` en PowerShell 5.1: el pipe recodifica el texto y corrompe los acentos (guarda los archivos `.sql` en UTF-8).

**Importante:** ejecutar `001` antes que `002`, y luego `004` y `006`. El `001` crea las tablas; el `002` inserta los datos base; el `004` añade notificaciones y el `006` privacidad, matriz de roles y checksums.

Si `mysql` no está en el PATH, usa la ruta completa:

```powershell
cmd /c '"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u cafe_admin -p -h 127.0.0.1 -P 3306 cafe_itsh < database\migrations\001_crear_esquema.sql'
```

## Ejecutar desde el cliente interactivo (`mysql>`)

Abre el cliente y usa el comando `source` (o su atajo `\.`) para cargar cada archivo:

```powershell
mysql -u cafe_admin -p -h 127.0.0.1 -P 3306
```

```sql
mysql> use cafe_itsh;
mysql> source C:/cafeITSH/database/migrations/001_crear_esquema.sql;
mysql> source C:/cafeITSH/database/migrations/002_seed_inicial.sql;
mysql> source C:/cafeITSH/database/migrations/004_notificaciones.sql;
mysql> source C:/cafeITSH/database/migrations/006_privacidad.sql;
```

Usa `/` en las rutas (también sirve `\\`); evita `\` simple porque el cliente lo interpreta como escape.

## Ejecutar con DBeaver

1. Abre DBeaver y crea una conexión a **MySQL** con los datos de la tabla de arriba.
2. Abre el archivo `database/migrations/001_crear_esquema.sql` en un editor SQL.
3. Selecciona toda la consulta y ejecuta (Alt+X o botón SQL → Execute SQL script).
4. Repite con `002_seed_inicial.sql`, `004_notificaciones.sql` y `006_privacidad.sql`, en ese orden.

## Verificar que todo quedó bien

```powershell
mysql -u cafe_admin -p -h 127.0.0.1 -P 3306 cafe_itsh -e "SHOW TABLES;"
```

Debe mostrar 15 tablas: `auditoria_privacidad`, `consentimiento`, `estado_pedido`, `menu_dia`, `migracion_aplicada`, `notificacion`, `pago`, `pedido`, `pedido_detalle`, `pedido_estado_historial`, `platillo`, `rol`, `transicion_estado`, `transicion_rol` y `usuario` (esto requiere haber aplicado también `004` y `006`).

Ver el menú de ejemplo del día:

```powershell
mysql -u cafe_admin -p -h 127.0.0.1 -P 3306 cafe_itsh -e "SELECT md.fecha, p.nombre, md.precio, md.especial FROM menu_dia md JOIN platillo p ON p.id = md.platillo_id ORDER BY p.nombre;"
```

## Notas

- El `001` usa `CREATE TABLE` normal: si las tablas ya existen, fallará con "Table '...' already exists" (esto es esperado; no re-ejecutes `001` sobre una BD ya poblada sin antes limpiar).
- El `002` usa `INSERT IGNORE`, por lo que es seguro de re-ejecutar: no duplica roles, estados, transiciones ni el menú del día. Desde la migración `006`, `platillo.nombre` tiene la clave única `uq_platillo_nombre`.
- Los CHECK de MySQL se aplican en 8.0.16 o superior; en versiones anteriores se aceptan pero no se validan.
- El menú de ejemplo se inserta con la fecha actual (`CURRENT_DATE`). Para tener menú en otro día, ejecuta un `INSERT` manual en `menu_dia` con la fecha deseada.
- Se recomienda usar siempre **`cafe_admin`** para el trabajo diario del proyecto y reservar el usuario `root` solo para tareas administrativas.

## Sprint 11 — migraciones y semillas

La forma recomendada de aplicar migraciones es el migrador de Node, que respeta el orden, registra `migracion_aplicada` y compara checksums:

```powershell
cd backend
npm.cmd run migrate
```

- Los archivos de datos de desarrollo ya **no** viven en `database/migrations/`.
- Para sembrar explícitamente datos de desarrollo: `npm.cmd run seed:dev`.
- `seed:dev` se niega a ejecutarse con `NODE_ENV=production`.
- Si una migración ya aplicada cambia de contenido, el migrador avisa del checksum distinto; revisar antes de continuar.
- La migración `006_privacidad.sql` agrega consentimiento, auditoría, matriz rol↔estado y `uq_platillo_nombre`.
- Las pruebas de integración usan `DATABASE_URL_TEST`; ver `Docs/operacion/backups.md`.

## Producción (Sprint 12) — Pre-deploy desde la imagen

En Railway el build usa el `Dockerfile` de la raíz y el Pre-Deploy ejecuta:

```powershell
node backend/dist/db/migrate.js
```

La imagen contiene únicamente `001_crear_esquema.sql`, `002_seed_inicial.sql`,
`004_notificaciones.sql` y `006_privacidad.sql` bajo `/app/database/migrations/`. Si se autoriza
una migración nueva, hay que añadirla a la whitelist del `Dockerfile` antes de desplegar.
En producción `migrate.ts` exige `DATABASE_URL_MIGRACION` con un usuario distinto del de runtime.
No ejecutar este comando manualmente contra la BD productiva sin los Gates A–E y el respaldo PITR.
