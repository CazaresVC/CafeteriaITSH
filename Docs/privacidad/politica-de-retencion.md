# Política de retención — Cafetería ITSH

**Versión**: 1.0 (Sprint 11)

La regla general es **anonimizar antes que borrar**. El borrado físico requiere revisión humana y se documenta en la auditoría de privacidad.

| Dato | Plazo configurable | Acción automática | Acción sujeta a revisión |
|---|---:|---|---|
| Pedidos entregados o cancelados | `RETENCION_PEDIDOS_MESES` = 12 | quitar `cliente_nombre` | borrar historial completo |
| Pagos | `RETENCION_PAGOS_ANIOS` = 5 | solo identificación de candidatos | borrar por obligación fiscal |
| Notificaciones | `RETENCION_NOTIFICACIONES_MESES` = 6 | limpiar `detalle_error` | borrar avisos antiguos |
| Cuentas inactivas | `RETENCION_CUENTAS_INACTIVAS_MESES` = 24 | solo identificación de candidatos | anonimizar o borrar cuenta |

La "inactividad" se aproxima con cuentas creadas antes del plazo y sin pedidos recientes, porque el esquema actual no registra último acceso. Esta limitación debe revisarse si se añade auditoría de inicio de sesión.

## Uso del script

Desde `backend/`:

```powershell
npm.cmd run retencion -- --dry-run
npm.cmd run retencion -- --confirm --revisor "Nombre del revisor"
```

- `--dry-run` (modo por defecto) solo imprime el resumen; no modifica datos.
- `--confirm` ejecuta las anonimizaciones autorizadas y exige `--revisor`.
- El borrado físico **no** está automatizado: `--borrar` se rechaza.
- El script se niega a ejecutarse si `NODE_ENV=production`.

Cada ejecución con `--confirm` registra un evento en `auditoria_privacidad` con el resumen y el nombre del revisor.

## Revisión

Antes de borrar, revisar:

1. Respaldo vigente (`Docs/operacion/backups.md`).
2. Resultado de `backend/scripts/verificar-bd.sql`.
3. Candidatos listados por `--dry-run`.
4. Obligaciones fiscales y escolares aplicables.

Los plazos son configurables y deben confirmarse con la patrocinadora antes de producción.
