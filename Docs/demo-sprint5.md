# Demostración del MVP — Sprint 5

Guion para demostrar el flujo completo a la patrocinadora:
menú → selección → pedido → pago → cocina → preparación → listo → notificación → recogida.

## Preparación

> **SOLO DESARROLLO/DEMO — NUNCA PRODUCCIÓN.** Los comandos de esta guía no deben ejecutarse contra una base de producción.

1. Abrir una terminal en la raíz del repositorio y aplicar migraciones de estructura. `npm.cmd run migrate` lee
   `database/migrations/` y aplica `001_crear_esquema.sql`, `002_seed_inicial.sql`,
   `004_notificaciones.sql` y `006_privacidad.sql`; no aplica los seeds de demostración.

   ```powershell
   cd backend
   npm.cmd run migrate
   ```

2. Cargar datos de demostración sin salir de `backend`. `npm.cmd run seed:dev` lee los archivos de
   `database/seeds/desarrollo/` (`003_seed_usuarios.sql` y `005_seed_demo.sql`) y se niega a
   ejecutarse con `NODE_ENV=production`.

   ```powershell
   npm.cmd run seed:dev
   ```

   > **SOLO DESARROLLO/DEMO — NUNCA PRODUCCIÓN.**

3. En dos terminales nuevas ubicadas en la raíz del repositorio, levantar backend y frontend:

   ```powershell
   cd backend;  npm.cmd run dev        # http://localhost:3000
   cd frontend; npm.cmd run dev        # http://localhost:5173
   ```

4. Menú del día: el menú inicial se obtiene de `database/migrations/002_seed_inicial.sql`, que
   usa `CURRENT_DATE` al aplicar la migración; no proviene de los seeds de demostración. Si el
   demo es otro día, entrar como **Admin** → `/admin/menu`, elegir la fecha y pulsar
   **“Republicar menú del día”** (copia el menú más reciente en un clic).

5. Cuentas de demo — **SOLO DESARROLLO/DEMO — NUNCA PRODUCCIÓN.** Creadas por
   `database/seeds/desarrollo/003_seed_usuarios.sql`.

   > Este es el único registro de credenciales ficticias de demostración; no las reutilices fuera de un entorno local.

   | Rol | Correo | Contraseña |
   | --- | --- | --- |
   | Cliente | `cliente@cafeitsh.local` | `Cliente1234` |
   | Caja | `cajero@cafeitsh.local` | `Cajero1234` |
   | Cocina | `cocinero@cafeitsh.local` | `Cocinero1234` |
   | Admin | `admin@cafeitsh.local` | `Admin1234` |

   > La sesión usa una cookie `token` compartida por pestañas del mismo navegador. Para mostrar
   > cliente + caja + cocina a la vez, usar ventanas de incógnito distintas.

## Guion

1. **Cliente** (cuenta Cliente de la tabla anterior): abrir `/menu`, agregar platillos y confirmar el pedido
   en `/pedido`. Elegir hora de recolección ≥ 10 min y pagar en línea en `/pedido/pago`.
   - Esperado: el pedido queda `Pagado`.
2. **Mis pedidos** (`/mis-pedidos`): el cliente ve su pedido en `Pagado`. La lista se refresca
   sola (polling).
3. **Cocina** (cuenta Cocina de la tabla anterior): en `/cocina` aparece el pedido pagado. Pulsar
   *Iniciar preparación* → `En preparación`, luego *Marcar listo* → `Listo`.
4. **Notificación**: en la barra del cliente aparece el badge *Avisos* con el aviso
   "Tu pedido está listo para recoger". Al abrir el detalle y pulsar el aviso se marca como visto.
5. **(Opcional) Caja** (cuenta Caja de la tabla anterior): capturar un pedido de mostrador en `/caja`
   (platillos, cantidades, cliente opcional) y cobrar en efectivo → `Pagado`.
6. **Recogida**: la cocina pulsa *Marcar entregado* → `Entregado`. El cliente ve el estado final
   en `/mis-pedidos`.

## Puntos a destacar

- El aviso se genera siempre que un pedido llega a `Listo` (evento de dominio, fuera de la ruta
  crítica del pedido).
- Si el canal externo falla, el aviso queda `fallida` y el pedido permanece intacto; el reintento
  (admin) no duplica avisos.
- Un cliente nunca ve pedidos ni avisos de otro cliente (404, sin revelar existencia).

## Verificación automatizada

```powershell
cd backend;  npm.cmd test; npm.cmd run typecheck; npm.cmd run build
cd frontend; npm.cmd test; npm.cmd run typecheck; npm.cmd run lint; npm.cmd run build
```

Pruebas críticas en verde: estados, pagos y permisos (`backend/tests/`), y flujo completo
(`backend/tests/flujo.completo.test.ts`).
