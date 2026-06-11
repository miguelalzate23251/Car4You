-- ============================================================================
-- 🔧 FIX CAR4YOU DATABASE - Soluciona todos los errores de constraints
-- ============================================================================
-- Ejecuta esto en SQL Developer como un solo bloque

-- ============================================================================
-- 1. LIMPIAR TABLA USUARIOS (Remover duplicados de emails)
-- ============================================================================

-- Ver qué emails están duplicados
SELECT correo, COUNT(*) as cantidad FROM usuarios GROUP BY correo HAVING COUNT(*) > 1;

-- Mantener solo el usuario más reciente para cada email
DELETE FROM usuarios
WHERE id_usuario NOT IN (
  SELECT MAX(id_usuario) FROM usuarios GROUP BY LOWER(correo)
);

COMMIT;

-- Verificar que no hay duplicados
SELECT COUNT(*) as total_usuarios FROM usuarios;
SELECT correo FROM usuarios ORDER BY correo;

-- ============================================================================
-- 2. CREAR SECUENCIAS PARA TABLAS DE REFERENCIA
-- ============================================================================

-- Ciudades
BEGIN
  EXECUTE IMMEDIATE 'DROP SEQUENCE ciudades_seq';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE SEQUENCE ciudades_seq
    START WITH 1
    INCREMENT BY 1
    NOCACHE;

BEGIN
  EXECUTE IMMEDIATE 'DROP TRIGGER ciudades_trg';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE OR REPLACE TRIGGER ciudades_trg
BEFORE INSERT ON ciudades
FOR EACH ROW
BEGIN
    IF :NEW.id_ciudad IS NULL THEN
        SELECT ciudades_seq.NEXTVAL INTO :NEW.id_ciudad FROM DUAL;
    END IF;
END;
/

-- Estados Pago
BEGIN
  EXECUTE IMMEDIATE 'DROP SEQUENCE estados_pago_seq';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE SEQUENCE estados_pago_seq
    START WITH 1
    INCREMENT BY 1
    NOCACHE;

BEGIN
  EXECUTE IMMEDIATE 'DROP TRIGGER estados_pago_trg';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE OR REPLACE TRIGGER estados_pago_trg
BEFORE INSERT ON estados_pago
FOR EACH ROW
BEGIN
    IF :NEW.id_estado_pago IS NULL THEN
        SELECT estados_pago_seq.NEXTVAL INTO :NEW.id_estado_pago FROM DUAL;
    END IF;
END;
/

-- Estados Reserva
BEGIN
  EXECUTE IMMEDIATE 'DROP SEQUENCE estados_reserva_seq';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE SEQUENCE estados_reserva_seq
    START WITH 1
    INCREMENT BY 1
    NOCACHE;

BEGIN
  EXECUTE IMMEDIATE 'DROP TRIGGER estados_reserva_trg';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE OR REPLACE TRIGGER estados_reserva_trg
BEFORE INSERT ON estados_reserva
FOR EACH ROW
BEGIN
    IF :NEW.id_estado_reserva IS NULL THEN
        SELECT estados_reserva_seq.NEXTVAL INTO :NEW.id_estado_reserva FROM DUAL;
    END IF;
END;
/

-- Estados Viaje
BEGIN
  EXECUTE IMMEDIATE 'DROP SEQUENCE estados_viaje_seq';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE SEQUENCE estados_viaje_seq
    START WITH 1
    INCREMENT BY 1
    NOCACHE;

BEGIN
  EXECUTE IMMEDIATE 'DROP TRIGGER estados_viaje_trg';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE OR REPLACE TRIGGER estados_viaje_trg
BEFORE INSERT ON estados_viaje
FOR EACH ROW
BEGIN
    IF :NEW.id_estado_viaje IS NULL THEN
        SELECT estados_viaje_seq.NEXTVAL INTO :NEW.id_estado_viaje FROM DUAL;
    END IF;
END;
/

-- Marcas Vehículos
BEGIN
  EXECUTE IMMEDIATE 'DROP SEQUENCE marcas_vehiculos_seq';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE SEQUENCE marcas_vehiculos_seq
    START WITH 1
    INCREMENT BY 1
    NOCACHE;

BEGIN
  EXECUTE IMMEDIATE 'DROP TRIGGER marcas_vehiculos_trg';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE OR REPLACE TRIGGER marcas_vehiculos_trg
BEFORE INSERT ON marcas_vehiculos
FOR EACH ROW
BEGIN
    IF :NEW.id_marca IS NULL THEN
        SELECT marcas_vehiculos_seq.NEXTVAL INTO :NEW.id_marca FROM DUAL;
    END IF;
END;
/

-- Métodos Pago
BEGIN
  EXECUTE IMMEDIATE 'DROP SEQUENCE metodos_pago_seq';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE SEQUENCE metodos_pago_seq
    START WITH 1
    INCREMENT BY 1
    NOCACHE;

BEGIN
  EXECUTE IMMEDIATE 'DROP TRIGGER metodos_pago_trg';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE OR REPLACE TRIGGER metodos_pago_trg
BEFORE INSERT ON metodos_pago
FOR EACH ROW
BEGIN
    IF :NEW.id_metodo_pago IS NULL THEN
        SELECT metodos_pago_seq.NEXTVAL INTO :NEW.id_metodo_pago FROM DUAL;
    END IF;
END;
/

-- Tipos Roles
BEGIN
  EXECUTE IMMEDIATE 'DROP SEQUENCE tipos_roles_seq';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE SEQUENCE tipos_roles_seq
    START WITH 1
    INCREMENT BY 1
    NOCACHE;

BEGIN
  EXECUTE IMMEDIATE 'DROP TRIGGER tipos_roles_trg';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

CREATE OR REPLACE TRIGGER tipos_roles_trg
BEFORE INSERT ON tipos_roles
FOR EACH ROW
BEGIN
    IF :NEW.id_rol IS NULL THEN
        SELECT tipos_roles_seq.NEXTVAL INTO :NEW.id_rol FROM DUAL;
    END IF;
END;
/

-- ============================================================================
-- 3. VERIFICAR QUE TODO ESTÁ CORRECTO
-- ============================================================================

SELECT 'VERIFICACIÓN COMPLETADA ✅' as resultado FROM DUAL;

-- Ver todas las secuencias
SELECT sequence_name FROM user_sequences ORDER BY sequence_name;

-- Ver todos los triggers
SELECT trigger_name FROM user_triggers ORDER BY trigger_name;

-- Contar usuarios finales
SELECT COUNT(*) as total_usuarios_limpios FROM usuarios;

-- ============================================================================
-- FIN DEL SCRIPT
-- ============================================================================
