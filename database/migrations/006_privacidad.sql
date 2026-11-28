-- ============================================================
-- 006_privacidad.sql
-- Consentimiento, anonimización y retención (Sprint 11).
-- Idempotente: cada cambio se aplica sólo si aún no existe.
-- NO inserta datos de demostración.
-- ============================================================

SET NAMES utf8mb4;

-- 1) Columnas de privacidad en usuario -------------------------
SET @existe := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'usuario'
     AND COLUMN_NAME = 'eliminado_en'
);
SET @sql := IF(
  @existe = 0,
  'ALTER TABLE usuario ADD COLUMN eliminado_en DATETIME NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @existe := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'usuario'
     AND COLUMN_NAME = 'consentimiento_version'
);
SET @sql := IF(
  @existe = 0,
  'ALTER TABLE usuario ADD COLUMN consentimiento_version VARCHAR(20) NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @existe := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'usuario'
     AND COLUMN_NAME = 'consentimiento_en'
);
SET @sql := IF(
  @existe = 0,
  'ALTER TABLE usuario ADD COLUMN consentimiento_en DATETIME NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2) Historial de consentimientos -----------------------------
CREATE TABLE IF NOT EXISTS consentimiento (
  id           INT NOT NULL AUTO_INCREMENT,
  usuario_id   INT NOT NULL,
  tipo         VARCHAR(40) NOT NULL,
  version      VARCHAR(20) NOT NULL,
  aceptado_en  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revocado_en  DATETIME NULL,
  PRIMARY KEY (id),
  KEY idx_consentimiento_usuario_tipo (usuario_id, tipo, aceptado_en),
  CONSTRAINT chk_consentimiento_tipo CHECK (tipo IN ('aviso_privacidad')),
  CONSTRAINT fk_consentimiento_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuario(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3) Auditoría de acciones de privacidad ----------------------
CREATE TABLE IF NOT EXISTS auditoria_privacidad (
  id             INT NOT NULL AUTO_INCREMENT,
  usuario_id     INT NULL,
  accion         VARCHAR(40) NOT NULL,
  detalles       JSON NULL,
  realizado_por  INT NULL,
  realizado_en   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_auditoria_usuario (usuario_id),
  KEY idx_auditoria_accion (accion),
  CONSTRAINT fk_auditoria_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuario(id) ON DELETE SET NULL,
  CONSTRAINT fk_auditoria_realizado_por FOREIGN KEY (realizado_por)
    REFERENCES usuario(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4) Matriz documentada rol ↔ estado --------------------------
CREATE TABLE IF NOT EXISTS transicion_rol (
  rol_id     INT NOT NULL,
  estado_id  INT NOT NULL,
  PRIMARY KEY (rol_id, estado_id),
  CONSTRAINT fk_transicion_rol_rol FOREIGN KEY (rol_id) REFERENCES rol(id),
  CONSTRAINT fk_transicion_rol_estado FOREIGN KEY (estado_id) REFERENCES estado_pedido(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO transicion_rol (rol_id, estado_id)
SELECT r.id, e.id
  FROM rol r
  JOIN estado_pedido e ON e.nombre IN (
    'Pendiente', 'Pagado', 'En preparación', 'Listo', 'Entregado', 'Cancelado'
  )
 WHERE (r.nombre = 'administrador')
    OR (r.nombre = 'cajero' AND e.nombre IN ('Pendiente', 'Pagado', 'Listo', 'Entregado', 'Cancelado'))
    OR (r.nombre = 'cocinero' AND e.nombre IN ('Pagado', 'En preparación', 'Listo', 'Cancelado'))
    OR (r.nombre = 'usuario' AND e.nombre IN ('Pendiente', 'Cancelado'));

-- 5) Unicidad de platillos (verificado: 0 duplicados) ---------
SET @existe := (
  SELECT COUNT(*) FROM information_schema.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'platillo'
     AND INDEX_NAME = 'uq_platillo_nombre'
);
SET @sql := IF(
  @existe = 0,
  'ALTER TABLE platillo ADD UNIQUE KEY uq_platillo_nombre (nombre)',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 6) Checksum para migraciones aplicadas ----------------------
SET @existe := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'migracion_aplicada'
     AND COLUMN_NAME = 'checksum'
);
SET @sql := IF(
  @existe = 0,
  'ALTER TABLE migracion_aplicada ADD COLUMN checksum VARCHAR(64) NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
