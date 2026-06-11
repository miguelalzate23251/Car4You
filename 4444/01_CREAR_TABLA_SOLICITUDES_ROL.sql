-- ============================================================================
-- 📋 SCRIPT: Crear tabla de solicitudes de cambio de rol
-- ============================================================================
-- Descripción: Crea la estructura para manejar solicitudes de pasajero a conductor
-- Fecha: 2026-05-22
-- Versión: 1.0
-- ============================================================================

-- 1. Crear tabla solicitudes_cambio_rol
CREATE TABLE solicitudes_cambio_rol (
  id_solicitud        NUMBER PRIMARY KEY,
  id_usuario          NUMBER NOT NULL,
  rol_anterior        VARCHAR2(50) DEFAULT 'PASAJERO',
  rol_nuevo           VARCHAR2(50) DEFAULT 'CONDUCTOR',
  id_vehiculo         NUMBER,
  numero_licencia     VARCHAR2(100),
  foto_licencia       BLOB,
  foto_licencia_url   VARCHAR2(500),
  estado              VARCHAR2(50) DEFAULT 'PENDIENTE',
  -- Estados posibles: PENDIENTE, APROBADA, RECHAZADA, CANCELADA
  fecha_solicitud     DATE DEFAULT SYSDATE,
  fecha_aprobacion    DATE,
  motivo_rechazo      VARCHAR2(1000),
  aprobado_por        NUMBER,
  comentarios_admin   VARCHAR2(1000),
  CONSTRAINT fk_solicitud_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
  CONSTRAINT fk_solicitud_vehiculo FOREIGN KEY (id_vehiculo)
    REFERENCES vehiculos(id_vehiculo),
  CONSTRAINT fk_solicitud_admin FOREIGN KEY (aprobado_por)
    REFERENCES usuarios(id_usuario)
);

-- Crear secuencia para id_solicitud
CREATE SEQUENCE seq_solicitud_cambio_rol
  START WITH 1
  INCREMENT BY 1
  NOCYCLE
  CACHE 20;

-- Trigger para auto-incrementar id_solicitud
CREATE OR REPLACE TRIGGER trg_solicitud_id
BEFORE INSERT ON solicitudes_cambio_rol
FOR EACH ROW
BEGIN
  IF :NEW.id_solicitud IS NULL THEN
    SELECT seq_solicitud_cambio_rol.NEXTVAL INTO :NEW.id_solicitud FROM dual;
  END IF;
END;
/

-- ============================================================================
-- 📋 TABLA: Índices para mejor performance
-- ============================================================================

-- Índice en estado para búsquedas rápidas
CREATE INDEX idx_solicitud_estado ON solicitudes_cambio_rol(estado);

-- Índice en id_usuario para búsquedas por usuario
CREATE INDEX idx_solicitud_usuario ON solicitudes_cambio_rol(id_usuario);

-- Índice compuesto para búsquedas frecuentes
CREATE INDEX idx_solicitud_usuario_estado ON solicitudes_cambio_rol(id_usuario, estado);

-- Índice en fecha para ordenamiento
CREATE INDEX idx_solicitud_fecha ON solicitudes_cambio_rol(fecha_solicitud DESC);

-- ============================================================================
-- 📋 COMENTARIOS EN TABLA Y COLUMNAS
-- ============================================================================

COMMENT ON TABLE solicitudes_cambio_rol
  IS 'Almacena solicitudes de cambio de rol de pasajero a conductor';

COMMENT ON COLUMN solicitudes_cambio_rol.id_solicitud
  IS 'ID único de la solicitud';

COMMENT ON COLUMN solicitudes_cambio_rol.id_usuario
  IS 'Usuario que solicita el cambio';

COMMENT ON COLUMN solicitudes_cambio_rol.rol_anterior
  IS 'Rol actual del usuario (normalmente PASAJERO)';

COMMENT ON COLUMN solicitudes_cambio_rol.rol_nuevo
  IS 'Rol solicitado (normalmente CONDUCTOR)';

COMMENT ON COLUMN solicitudes_cambio_rol.id_vehiculo
  IS 'Vehículo con el que el usuario desea trabajar';

COMMENT ON COLUMN solicitudes_cambio_rol.numero_licencia
  IS 'Número de licencia de conducir (opcional)';

COMMENT ON COLUMN solicitudes_cambio_rol.foto_licencia
  IS 'Foto de la licencia de conducir en formato BLOB';

COMMENT ON COLUMN solicitudes_cambio_rol.foto_licencia_url
  IS 'URL de acceso a la foto (para servidor de archivos)';

COMMENT ON COLUMN solicitudes_cambio_rol.estado
  IS 'Estado de la solicitud: PENDIENTE, APROBADA, RECHAZADA, CANCELADA';

COMMENT ON COLUMN solicitudes_cambio_rol.fecha_solicitud
  IS 'Fecha y hora de creación de la solicitud';

COMMENT ON COLUMN solicitudes_cambio_rol.fecha_aprobacion
  IS 'Fecha y hora de aprobación o rechazo';

COMMENT ON COLUMN solicitudes_cambio_rol.motivo_rechazo
  IS 'Razón por la cual se rechazó la solicitud (si aplica)';

COMMENT ON COLUMN solicitudes_cambio_rol.aprobado_por
  IS 'ID del admin que aprobó/rechazó la solicitud';

COMMENT ON COLUMN solicitudes_cambio_rol.comentarios_admin
  IS 'Comentarios adicionales del administrador';

-- ============================================================================
-- ✅ Verificación
-- ============================================================================

-- Ver estructura de la tabla creada
DESC solicitudes_cambio_rol;

-- Ver secuencia
SELECT * FROM user_sequences WHERE sequence_name = 'SEQ_SOLICITUD_CAMBIO_ROL';

-- Ver índices
SELECT index_name, table_name FROM user_indexes WHERE table_name = 'SOLICITUDES_CAMBIO_ROL';

-- ============================================================================
-- 📝 NOTAS
-- ============================================================================
/*
1. La tabla está lista para recibir solicitudes de cambio de rol
2. Los estados posibles son: PENDIENTE, APROBADA, RECHAZADA, CANCELADA
3. Se usa BLOB para la foto para máxima compatibilidad
4. Todos los campos de datos de aprobación son nulos hasta que se procese
5. El trigger maneja el auto-incremento automáticamente
6. Los índices aceleran búsquedas frecuentes
*/

-- Fin del script
