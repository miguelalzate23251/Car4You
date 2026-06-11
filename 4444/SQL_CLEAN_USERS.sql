-- ============================================================================
-- 🧹 LIMPIAR TABLA USUARIOS - CAR4YOU
-- ============================================================================
-- Este script elimina todos los usuarios y deja solo 3 de prueba
-- Copia y pega este contenido en SQL Developer
-- ============================================================================

-- 1. DESACTIVAR CONSTRAINTS TEMPORALMENTE
-- ============================================================================
PROMPT ⏳ Desactivando constraints...

BEGIN
  FOR rec IN (SELECT constraint_name, table_name
              FROM user_constraints
              WHERE constraint_type = 'R') LOOP
    EXECUTE IMMEDIATE 'ALTER TABLE ' || rec.table_name ||
                      ' DISABLE CONSTRAINT ' || rec.constraint_name;
  END LOOP;
END;
/

-- 2. LIMPIAR DATOS RELACIONADOS
-- ============================================================================
PROMPT 🗑️  Limpiando datos relacionados...

-- Eliminar pagos
DELETE FROM pagos;

-- Eliminar calificaciones
DELETE FROM calificaciones;

-- Eliminar viajes
DELETE FROM viajes;

-- Eliminar reservas
DELETE FROM reservas;

-- Eliminar solicitudes de cambio de rol
DELETE FROM solicitudes_cambio_rol;

-- Eliminar documentos de usuario
DELETE FROM documentos_usuario;

-- Eliminar vehículos
DELETE FROM vehiculos;

-- Eliminar usuarios
DELETE FROM usuarios;

COMMIT;

-- 3. REACTIVAR CONSTRAINTS
-- ============================================================================
PROMPT 🔐 Reactivando constraints...

BEGIN
  FOR rec IN (SELECT constraint_name, table_name
              FROM user_constraints
              WHERE constraint_type = 'R'
              AND table_name IN ('VIAJES', 'RESERVAS', 'PAGOS', 'CALIFICACIONES',
                                 'DOCUMENTOS_USUARIO', 'VEHICULOS', 'USUARIOS',
                                 'SOLICITUDES_CAMBIO_ROL')) LOOP
    EXECUTE IMMEDIATE 'ALTER TABLE ' || rec.table_name ||
                      ' ENABLE CONSTRAINT ' || rec.constraint_name;
  END LOOP;
END;
/

-- 4. INSERTAR 3 USUARIOS DE PRUEBA
-- ============================================================================
PROMPT 👥 Insertando 3 usuarios de prueba...

-- ADMIN: admin@test.com / admin123
INSERT INTO usuarios (nombre, correo, contrasena, id_rol, created_at)
VALUES (
  'Admin Test',
  'admin@test.com',
  'cd0a891a13621a5afd1d3151ea96f083:7db373c6a3039c4ac2faaf78c88ecdfd',
  3,
  SYSDATE
);

-- CONDUCTOR: conductor@test.com / conductor123
INSERT INTO usuarios (nombre, correo, contrasena, id_rol, created_at)
VALUES (
  'Conductor Test',
  'conductor@test.com',
  'e2ca3735da9f4d633c643cc2dab76093:44afbd3ba97c9f9ed83e1e5907886257',
  2,
  SYSDATE
);

-- PASAJERO: pasajero@test.com / pasajero123
INSERT INTO usuarios (nombre, correo, contrasena, id_rol, created_at)
VALUES (
  'Pasajero Test',
  'pasajero@test.com',
  'f97e75d33edb71462c7005be0cf0c491:3f3f07bff1e55de415bf8af7a27014ad',
  1,
  SYSDATE
);

COMMIT;

-- 5. INSERTAR VEHÍCULO PARA CONDUCTOR
-- ============================================================================
PROMPT 🚗 Insertando vehículo...

INSERT INTO vehiculos (id_conductor, placa, marca, modelo, anio, color, capacidad, estado, created_at)
VALUES (
  (SELECT id_usuario FROM usuarios WHERE correo = 'conductor@test.com'),
  'ABC-123',
  'Toyota',
  'Corolla',
  2023,
  'Gris',
  4,
  'ACTIVO',
  SYSDATE
);

COMMIT;

-- 6. VERIFICACIÓN FINAL
-- ============================================================================
PROMPT
PROMPT ╔═══════════════════════════════════════════════════════════════╗
PROMPT ║                    ✅ TABLA LIMPIADA                          ║
PROMPT ╚═══════════════════════════════════════════════════════════════╝

PROMPT
PROMPT 👥 USUARIOS CREADOS (3 Total):
SELECT id_usuario AS ID, nombre, correo, id_rol AS ROL FROM usuarios ORDER BY id_usuario;

PROMPT
PROMPT 🚗 VEHÍCULOS:
SELECT * FROM vehiculos;

PROMPT
PROMPT ═══════════════════════════════════════════════════════════════
PROMPT CREDENCIALES DE PRUEBA:
PROMPT ═══════════════════════════════════════════════════════════════

PROMPT
PROMPT 🔓 ADMIN:
PROMPT   Correo:     admin@test.com
PROMPT   Contraseña: admin123
PROMPT

PROMPT 🚗 CONDUCTOR:
PROMPT   Correo:     conductor@test.com
PROMPT   Contraseña: conductor123
PROMPT

PROMPT 👤 PASAJERO:
PROMPT   Correo:     pasajero@test.com
PROMPT   Contraseña: pasajero123
PROMPT

PROMPT ═══════════════════════════════════════════════════════════════
