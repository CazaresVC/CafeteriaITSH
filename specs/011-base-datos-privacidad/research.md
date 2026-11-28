# Research: Base de datos y privacidad

## Decisiones técnicas

1. **Anonimizar antes que borrar**: pedidos, pagos e historial tienen valor fiscal y FKs. La anonimización conserva integridad y cumple el principio de minimización. El borrado físico queda sujeto a revisión humana.
2. **Consentimiento versionado**: se guarda `tipo`, `version`, `aceptado_en` y `revocado_en` en `consentimiento`, además de un espejo en `usuario`. Así se puede demostrar qué versión del Aviso se aceptó.
3. **Sin autorizaciones opcionales**: el responsable indicó que no desea "Deseo recibir promociones". No se crea esa opción ni se envía ningún dato a proveedor de marketing.
4. **Aislamiento de entornos**: `DATABASE_URL` (desarrollo/producción futura) y `DATABASE_URL_TEST` (pruebas). `setup.ts` sobreescribe `DATABASE_URL` con la de test antes de importar el pool.
5. **Seeds separados**: los datos demo ya no se aplican con migraciones. `migrate.ts` solo lee `database/migrations`; un script `seed:dev` explícito carga `database/seeds/desarrollo` con guard `NODE_ENV !== 'production'`.
6. **Fail-closed**: configuración de ventana inválida ya no abre la ventana de pedidos; lanza error 500 controlado.
7. **Errores y PII**: `detalleError` permanece en BD para diagnóstico interno, pero no se incluye en las respuestas de la API.
8. **Retención**: plazos por variable de entorno; el script por defecto solo informa. Para escribir requiere `--confirm` y `--revisor`.

## Normativa

- **LFPDPPP (México)**: aviso de privacidad, consentimiento, derechos ARCO y responsable del tratamiento.
- **GDPR (UE)**: base de consentimiento, portabilidad (exportación), minimización y derecho de supresión/anonimización.
- Los plazos son un punto de partida y deben revisarse contra obligaciones fiscales aplicables antes de borrar.

## Alternativas descartadas

- Borrado físico de usuarios: rompería FKs de pedidos/pagos y eliminaría evidencia fiscal.
- Canal de notificaciones externo: fuera de alcance; se mantiene solo in-app.
- Hostear la BD en el mismo repositorio: hosting se difiere a spec 012.
