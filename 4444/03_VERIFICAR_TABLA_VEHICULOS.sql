-- ============================================================================
-- 📋 SCRIPT: Verificar/Crear tabla de vehículos
-- ============================================================================
-- Descripción: Verifica si existe la tabla de vehículos, si no, la crea
-- Fecha: 2026-05-22
-- Versión: 1.0
-- ============================================================================

-- 1. Verificar si existe la tabla vehiculos
-- Si existe, saltará este bloque

BEGIN
  EXECUTE IMMEDIATE 'CREATE TABLE vehiculos (
    id_vehiculo         NUMBER PRIMARY KEY,
    id_usuario          NUMBER NOT NULL,
    marca               VARCHAR2(100) NOT NULL,
    modelo              VARCHAR2(100) NOT NULL,
    year                NUMBER(4),
    placa               VARCHAR2(20) UNIQUE NOT NULL,
    tipo_vehiculo       VARCHAR2(50) NOT NULL,
    color               VARCHAR2(50),
    numero_serie        VARCHAR2(100),
    capacidad_pasajeros NUMBER DEFAULT 4,
    estado              VARCHAR2(50) DEFAULT ''ACTIVO'',
    fecha_creacion      DATE DEFAULT SYSDATE,
    CONSTRAINT fk_vehiculo_usuario FOREIGN KEY (id_usuario)
      REFERENCES usuarios(id_usuario) ON DELETE CASCADE
  )';

  DBMS_OUTPUT.PUT_LINE('✅ Tabla vehiculos creada correctamente');

EXCEPTION
  WHEN OTHERS THEN
    IF SQLCODE = -955 THEN
      DBMS_OUTPUT.PUT_LINE('ℹ️ Tabla vehiculos ya existe');
    ELSE
      DBMS_OUTPUT.PUT_LINE('❌ Error: ' || SQLERRM);
      RAISE;
    END IF;
END;
/

-- 2. Crear secuencia para vehículos (si no existe)
BEGIN
  EXECUTE IMMEDIATE 'CREATE SEQUENCE seq_vehiculo
    START WITH 1
    INCREMENT BY 1
    NOCYCLE
    CACHE 20';

  DBMS_OUTPUT.PUT_LINE('✅ Secuencia seq_vehiculo creada correctamente');

EXCEPTION
  WHEN OTHERS THEN
    IF SQLCODE = -955 THEN
      DBMS_OUTPUT.PUT_LINE('ℹ️ Secuencia seq_vehiculo ya existe');
    ELSE
      DBMS_OUTPUT.PUT_LINE('❌ Error: ' || SQLERRM);
    END IF;
END;
/

-- 3. Crear trigger para auto-incremento
BEGIN
  EXECUTE IMMEDIATE 'CREATE OR REPLACE TRIGGER trg_vehiculo_id
  BEFORE INSERT ON vehiculos
  FOR EACH ROW
  BEGIN
    IF :NEW.id_vehiculo IS NULL THEN
      SELECT seq_vehiculo.NEXTVAL INTO :NEW.id_vehiculo FROM dual;
    END IF;
  END;';

  DBMS_OUTPUT.PUT_LINE('✅ Trigger trg_vehiculo_id creado correctamente');

EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('ℹ️ Trigger ya existe o error: ' || SQLERRM);
END;
/

-- 4. Crear índices en tabla vehiculos
BEGIN
  EXECUTE IMMEDIATE 'CREATE INDEX idx_vehiculo_usuario ON vehiculos(id_usuario)';
  DBMS_OUTPUT.PUT_LINE('✅ Índice idx_vehiculo_usuario creado');
EXCEPTION WHEN OTHERS THEN
  DBMS_OUTPUT.PUT_LINE('ℹ️ Índice ya existe');
END;
/

BEGIN
  EXECUTE IMMEDIATE 'CREATE INDEX idx_vehiculo_placa ON vehiculos(placa)';
  DBMS_OUTPUT.PUT_LINE('✅ Índice idx_vehiculo_placa creado');
EXCEPTION WHEN OTHERS THEN
  DBMS_OUTPUT.PUT_LINE('ℹ️ Índice ya existe');
END;
/

BEGIN
  EXECUTE IMMEDIATE 'CREATE INDEX idx_vehiculo_estado ON vehiculos(estado)';
  DBMS_OUTPUT.PUT_LINE('✅ Índice idx_vehiculo_estado creado');
EXCEPTION WHEN OTHERS THEN
  DBMS_OUTPUT.PUT_LINE('ℹ️ Índice ya existe');
END;
/

-- ============================================================================
-- 📋 VERIFICAR TABLA Y ESTRUCTURA
-- ============================================================================

SELECT table_name FROM user_tables WHERE table_name = 'VEHICULOS';

-- Si existe, ver su estructura
BEGIN
  EXECUTE IMMEDIATE 'DESC vehiculos';
EXCEPTION WHEN OTHERS THEN
  NULL;
END;
/

-- Ver índices
SELECT index_name, table_name
FROM user_indexes
WHERE table_name = 'VEHICULOS';

-- ============================================================================
-- 📝 NOTAS
-- ============================================================================
/*
1. Si la tabla ya existe, los scripts CREATE TABLE serán ignorados
2. La tabla vehiculos es esencial para las solicitudes de cambio de rol
3. Se usa para vincular qué vehículo usará el conductor
4. Los índices aceleran búsquedas por usuario, placa y estado
*/

-- Fin del script
