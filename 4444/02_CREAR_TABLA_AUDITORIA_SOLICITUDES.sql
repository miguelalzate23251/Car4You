-- ============================================================================
-- 📋 SCRIPT: Crear tabla de auditoría para solicitudes
-- ============================================================================
-- Descripción: Registra historial de cambios en solicitudes (quién, cuándo, qué)
-- Fecha: 2026-05-22
-- Versión: 1.0
-- ============================================================================

-- 1. Crear tabla de auditoría
CREATE TABLE auditoria_solicitudes_rol (
  id_auditoria        NUMBER PRIMARY KEY,
  id_solicitud        NUMBER NOT NULL,
  id_usuario_accion   NUMBER,
  tipo_accion         VARCHAR2(50) NOT NULL,
  -- Tipos: CREADA, APROBADA, RECHAZADA, CANCELADA, MODIFICADA
  estado_anterior     VARCHAR2(50),
  estado_nuevo        VARCHAR2(50),
  descripcion         VARCHAR2(1000),
  fecha_accion        DATE DEFAULT SYSDATE,
  ip_address          VARCHAR2(45),
  user_agent          VARCHAR2(500),
  CONSTRAINT fk_auditoria_solicitud FOREIGN KEY (id_solicitud)
    REFERENCES solicitudes_cambio_rol(id_solicitud) ON DELETE CASCADE,
  CONSTRAINT fk_auditoria_usuario FOREIGN KEY (id_usuario_accion)
    REFERENCES usuarios(id_usuario)
);

-- Crear secuencia para id_auditoria
CREATE SEQUENCE seq_auditoria_solicitud
  START WITH 1
  INCREMENT BY 1
  NOCYCLE
  CACHE 20;

-- Trigger para auto-incrementar id_auditoria
CREATE OR REPLACE TRIGGER trg_auditoria_id
BEFORE INSERT ON auditoria_solicitudes_rol
FOR EACH ROW
BEGIN
  IF :NEW.id_auditoria IS NULL THEN
    SELECT seq_auditoria_solicitud.NEXTVAL INTO :NEW.id_auditoria FROM dual;
  END IF;
END;
/

-- ============================================================================
-- 📋 ÍNDICES
-- ============================================================================

CREATE INDEX idx_auditoria_solicitud ON auditoria_solicitudes_rol(id_solicitud);
CREATE INDEX idx_auditoria_fecha ON auditoria_solicitudes_rol(fecha_accion DESC);
CREATE INDEX idx_auditoria_tipo ON auditoria_solicitudes_rol(tipo_accion);

-- ============================================================================
-- 📝 COMENTARIOS
-- ============================================================================

COMMENT ON TABLE auditoria_solicitudes_rol
  IS 'Auditoría de cambios en solicitudes de rol';

COMMENT ON COLUMN auditoria_solicitudes_rol.id_auditoria
  IS 'ID único del registro de auditoría';

COMMENT ON COLUMN auditoria_solicitudes_rol.id_solicitud
  IS 'ID de la solicitud que se modificó';

COMMENT ON COLUMN auditoria_solicitudes_rol.id_usuario_accion
  IS 'Usuario que realizó la acción (admin generalmente)';

COMMENT ON COLUMN auditoria_solicitudes_rol.tipo_accion
  IS 'Tipo de acción: CREADA, APROBADA, RECHAZADA, CANCELADA, MODIFICADA';

COMMENT ON COLUMN auditoria_solicitudes_rol.estado_anterior
  IS 'Estado anterior a la acción';

COMMENT ON COLUMN auditoria_solicitudes_rol.estado_nuevo
  IS 'Estado nuevo después de la acción';

COMMENT ON COLUMN auditoria_solicitudes_rol.descripcion
  IS 'Descripción detallada de la acción';

COMMENT ON COLUMN auditoria_solicitudes_rol.fecha_accion
  IS 'Fecha y hora de la acción';

COMMENT ON COLUMN auditoria_solicitudes_rol.ip_address
  IS 'IP del usuario que realizó la acción';

COMMENT ON COLUMN auditoria_solicitudes_rol.user_agent
  IS 'Browser/cliente usado para la acción';

-- ============================================================================
-- 🔄 TRIGGER: Registrar cambios en solicitudes_cambio_rol
-- ============================================================================

CREATE OR REPLACE TRIGGER trg_registrar_cambios_solicitud
AFTER UPDATE ON solicitudes_cambio_rol
FOR EACH ROW
BEGIN
  IF :NEW.estado != :OLD.estado THEN
    INSERT INTO auditoria_solicitudes_rol (
      id_solicitud,
      id_usuario_accion,
      tipo_accion,
      estado_anterior,
      estado_nuevo,
      descripcion,
      fecha_accion
    ) VALUES (
      :NEW.id_solicitud,
      :NEW.aprobado_por,
      CASE
        WHEN :NEW.estado = 'APROBADA' THEN 'APROBADA'
        WHEN :NEW.estado = 'RECHAZADA' THEN 'RECHAZADA'
        WHEN :NEW.estado = 'CANCELADA' THEN 'CANCELADA'
        ELSE 'MODIFICADA'
      END,
      :OLD.estado,
      :NEW.estado,
      CASE
        WHEN :NEW.estado = 'APROBADA' THEN 'Solicitud aprobada por admin'
        WHEN :NEW.estado = 'RECHAZADA' THEN 'Solicitud rechazada: ' || :NEW.motivo_rechazo
        WHEN :NEW.estado = 'CANCELADA' THEN 'Usuario canceló la solicitud'
        ELSE :NEW.comentarios_admin
      END,
      SYSDATE
    );
  END IF;
END;
/

-- ============================================================================
-- ✅ Verificación
-- ============================================================================

DESC auditoria_solicitudes_rol;

SELECT * FROM user_sequences WHERE sequence_name LIKE 'SEQ_AUDITORIA%';

-- ============================================================================
-- 📝 NOTAS
-- ============================================================================
/*
1. La tabla de auditoría registra TODOS los cambios de estado
2. El trigger se ejecuta automáticamente después de cada UPDATE
3. Se registra quién hizo la acción, cuándo, y qué cambió
4. Útil para investigar y rastrear decisiones
5. Los datos IP y User-Agent se rellenan desde la aplicación
*/

-- Fin del script
