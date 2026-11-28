-- Verificación final de integridad y privacidad (Sprint 11)
SET NAMES utf8mb4;

SELECT 'tablas' AS revision, COUNT(*) AS total
  FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE();

SELECT 'migraciones' AS revision, COUNT(*) AS total,
       SUM(archivo = '006_privacidad.sql' AND checksum IS NULL) AS sin_checksum_006,
       SUM(archivo <> '006_privacidad.sql' AND checksum IS NULL) AS checksum_legado_esperado
  FROM migracion_aplicada;

SELECT 'huérfanos' AS revision,
       (SELECT COUNT(*) FROM pedido_detalle d LEFT JOIN pedido p ON p.id = d.pedido_id WHERE p.id IS NULL) AS detalle,
       (SELECT COUNT(*) FROM pago g LEFT JOIN pedido p ON p.id = g.pedido_id WHERE p.id IS NULL) AS pago,
       (SELECT COUNT(*) FROM notificacion n LEFT JOIN pedido p ON p.id = n.pedido_id WHERE p.id IS NULL) AS notificacion,
       (SELECT COUNT(*) FROM consentimiento c LEFT JOIN usuario u ON u.id = c.usuario_id WHERE u.id IS NULL) AS consentimiento;

SELECT 'duplicados' AS revision,
       (SELECT COUNT(*) FROM (SELECT nombre FROM rol GROUP BY nombre HAVING COUNT(*) > 1) x) AS rol,
       (SELECT COUNT(*) FROM (SELECT nombre FROM estado_pedido GROUP BY nombre HAVING COUNT(*) > 1) x) AS estado,
       (SELECT COUNT(*) FROM (SELECT nombre FROM platillo GROUP BY nombre HAVING COUNT(*) > 1) x) AS platillo;

SELECT 'consentimiento' AS revision,
       COUNT(*) AS usuarios,
       SUM(consentimiento_version IS NOT NULL) AS con_version,
       SUM(consentimiento_en IS NOT NULL) AS con_fecha
  FROM usuario WHERE eliminado_en IS NULL;

SELECT 'demo_residual' AS revision,
       (SELECT COUNT(*) FROM pedido WHERE numero = 'ITS-DEMO-0001') AS pedido_demo,
       (SELECT COUNT(*) FROM usuario WHERE correo IN (
          'cliente1486411242@cafeitsh.local',
          'cliente1606082201@cafeitsh.local',
          'e2e.cliente3@cafeitsh.local'
       )) AS correos_prueba;

SELECT 'menu' AS revision, MIN(fecha) AS fecha_min, MAX(fecha) AS fecha_max, COUNT(*) AS total
  FROM menu_dia;
