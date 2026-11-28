-- ============================================================
-- limpiar-datos-prueba.sql
-- Limpieza autorizada SOLO sobre la base de desarrollo cafe_itsh.
-- Ejecutar después del respaldo y de validar en cafe_itsh_test.
-- NO ejecutar en producción.
-- ============================================================

SET NAMES utf8mb4;

START TRANSACTION;

DELETE n
  FROM notificacion n
  JOIN pedido p ON p.id = n.pedido_id
 WHERE p.numero = 'ITS-DEMO-0001';

DELETE g
  FROM pago g
  JOIN pedido p ON p.id = g.pedido_id
 WHERE p.numero = 'ITS-DEMO-0001';

DELETE h
  FROM pedido_estado_historial h
  JOIN pedido p ON p.id = h.pedido_id
 WHERE p.numero = 'ITS-DEMO-0001';

DELETE d
  FROM pedido_detalle d
  JOIN pedido p ON p.id = d.pedido_id
 WHERE p.numero = 'ITS-DEMO-0001';

DELETE FROM pedido WHERE numero = 'ITS-DEMO-0001';

UPDATE pedido SET creado_por = NULL
 WHERE creado_por IN (
   SELECT id FROM usuario WHERE correo IN (
     'cliente1486411242@cafeitsh.local',
     'cliente1606082201@cafeitsh.local',
     'e2e.cliente3@cafeitsh.local'
   )
 );

UPDATE pedido_estado_historial SET cambiado_por = NULL
 WHERE cambiado_por IN (
   SELECT id FROM usuario WHERE correo IN (
     'cliente1486411242@cafeitsh.local',
     'cliente1606082201@cafeitsh.local',
     'e2e.cliente3@cafeitsh.local'
   )
 );

UPDATE pago SET registrado_por = NULL
 WHERE registrado_por IN (
   SELECT id FROM usuario WHERE correo IN (
     'cliente1486411242@cafeitsh.local',
     'cliente1606082201@cafeitsh.local',
     'e2e.cliente3@cafeitsh.local'
   )
 );

DELETE n
  FROM notificacion n
  JOIN pedido p ON p.id = n.pedido_id
  JOIN usuario u ON u.id = p.usuario_id
 WHERE u.correo IN (
   'cliente1486411242@cafeitsh.local',
   'cliente1606082201@cafeitsh.local',
   'e2e.cliente3@cafeitsh.local'
 );

DELETE g
  FROM pago g
  JOIN pedido p ON p.id = g.pedido_id
  JOIN usuario u ON u.id = p.usuario_id
 WHERE u.correo IN (
   'cliente1486411242@cafeitsh.local',
   'cliente1606082201@cafeitsh.local',
   'e2e.cliente3@cafeitsh.local'
 );

DELETE h
  FROM pedido_estado_historial h
  JOIN pedido p ON p.id = h.pedido_id
  JOIN usuario u ON u.id = p.usuario_id
 WHERE u.correo IN (
   'cliente1486411242@cafeitsh.local',
   'cliente1606082201@cafeitsh.local',
   'e2e.cliente3@cafeitsh.local'
 );

DELETE d
  FROM pedido_detalle d
  JOIN pedido p ON p.id = d.pedido_id
  JOIN usuario u ON u.id = p.usuario_id
 WHERE u.correo IN (
   'cliente1486411242@cafeitsh.local',
   'cliente1606082201@cafeitsh.local',
   'e2e.cliente3@cafeitsh.local'
 );

DELETE FROM pedido
 WHERE usuario_id IN (
   SELECT id FROM usuario WHERE correo IN (
     'cliente1486411242@cafeitsh.local',
     'cliente1606082201@cafeitsh.local',
     'e2e.cliente3@cafeitsh.local'
   )
 );

DELETE u
  FROM usuario u
 WHERE u.correo IN (
   'cliente1486411242@cafeitsh.local',
   'cliente1606082201@cafeitsh.local',
   'e2e.cliente3@cafeitsh.local'
 );

COMMIT;

SELECT
  (SELECT COUNT(*) FROM pedido WHERE numero = 'ITS-DEMO-0001') AS pedido_demo_restante,
  (SELECT COUNT(*) FROM usuario WHERE correo IN (
     'cliente1486411242@cafeitsh.local',
     'cliente1606082201@cafeitsh.local',
     'e2e.cliente3@cafeitsh.local'
   )) AS correos_prueba_restantes;
