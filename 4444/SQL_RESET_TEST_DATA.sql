-- ============================================================================
-- 🔄 REINICIAR BASE DE DATOS CON DATOS DE PRUEBA - CAR4YOU
-- ============================================================================
-- Este script reinicia la base de datos con datos mínimos para testing
-- Copia y pega este contenido en SQL Developer
-- ============================================================================
-- ⚠️ ADVERTENCIA: Este script elimina y reinicia datos. Úsalo solo en desarrollo.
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

-- 2. LIMPIAR DATOS EXISTENTES
-- ============================================================================
PROMPT 🗑️  Limpiando datos existentes...

TRUNCATE TABLE viajes;
TRUNCATE TABLE reservas;
TRUNCATE TABLE pagos;
TRUNCATE TABLE calificaciones;
TRUNCATE TABLE documentos;
TRUNCATE TABLE vehiculos;
TRUNCATE TABLE usuarios;
TRUNCATE TABLE roles;
TRUNCATE TABLE ciudades;
TRUNCATE TABLE departamentos;

-- Nota: Ajusta según las tablas reales de tu BD
-- Si alguna tabla no existe, simplemente ignora el error

-- 3. RESETEAR SECUENCIAS
-- ============================================================================
PROMPT 🔄 Reseteando secuencias...

-- Descomentar según las secuencias que tengas
-- TRUNCATE TABLE sequence_table;
-- ALTER SEQUENCE seq_usuarios RESTART START WITH 1;
-- ALTER SEQUENCE seq_roles RESTART START WITH 1;
-- ALTER SEQUENCE seq_vehiculos RESTART START WITH 1;
-- ALTER SEQUENCE seq_viajes RESTART START WITH 1;

-- 4. INSERTAR ROLES (CRÍTICO)
-- ============================================================================
PROMPT 📋 Insertando roles...

INSERT INTO roles (id_rol, nombre, descripcion)
VALUES (1, 'PASAJERO', 'Usuario que solicita viajes');

INSERT INTO roles (id_rol, nombre, descripcion)
VALUES (2, 'CONDUCTOR', 'Usuario que ofrece viajes');

INSERT INTO roles (id_rol, nombre, descripcion)
VALUES (3, 'ADMIN', 'Administrador del sistema');

COMMIT;

-- 5. INSERTAR DEPARTAMENTOS
-- ============================================================================
PROMPT 🗺️  Insertando departamentos...

INSERT INTO departamentos (id_departamento, nombre, codigo)
VALUES (1, 'Antioquia', 'ANT');

INSERT INTO departamentos (id_departamento, nombre, codigo)
VALUES (2, 'Cundinamarca', 'CUN');

INSERT INTO departamentos (id_departamento, nombre, codigo)
VALUES (3, 'Valle del Cauca', 'VDC');

COMMIT;

-- 6. INSERTAR CIUDADES
-- ============================================================================
PROMPT 🏙️  Insertando ciudades...

INSERT INTO ciudades (id_ciudad, nombre, id_departamento)
VALUES (1, 'Medellín', 1);

INSERT INTO ciudades (id_ciudad, nombre, id_departamento)
VALUES (2, 'Bogotá', 2);

INSERT INTO ciudades (id_ciudad, nombre, id_departamento)
VALUES (3, 'Cali', 3);

COMMIT;

-- 7. INSERTAR USUARIOS DE PRUEBA
-- ============================================================================
PROMPT 👥 Insertando usuarios de prueba...

-- ADMIN: admin@test.com / admin123
-- Contraseña encriptada (AES-256-CBC)
INSERT INTO usuarios (id_usuario, nombre, correo, contrasena, id_rol, created_at)
VALUES (
  1,
  'Admin Test',
  'admin@test.com',
  'cd0a891a13621a5afd1d3151ea96f083:7db373c6a3039c4ac2faaf78c88ecdfd',
  3,
  SYSDATE
);

-- CONDUCTOR: conductor@test.com / conductor123
-- Contraseña encriptada (AES-256-CBC)
INSERT INTO usuarios (id_usuario, nombre, correo, contrasena, id_rol, created_at)
VALUES (
  2,
  'Conductor Test',
  'conductor@test.com',
  'e2ca3735da9f4d633c643cc2dab76093:44afbd3ba97c9f9ed83e1e5907886257',
  2,
  SYSDATE
);

-- PASAJERO: pasajero@test.com / pasajero123
-- Contraseña encriptada (AES-256-CBC)
INSERT INTO usuarios (id_usuario, nombre, correo, contrasena, id_rol, created_at)
VALUES (
  3,
  'Pasajero Test',
  'pasajero@test.com',
  'f97e75d33edb71462c7005be0cf0c491:3f3f07bff1e55de415bf8af7a27014ad',
  1,
  SYSDATE
);

COMMIT;

-- 8. INSERTAR VEHÍCULO PARA EL CONDUCTOR
-- ============================================================================
PROMPT 🚗 Insertando vehículos...

INSERT INTO vehiculos (
  id_vehiculo,
  id_conductor,
  placa,
  marca,
  modelo,
  anio,
  color,
  capacidad,
  estado,
  created_at
)
VALUES (
  1,
  2,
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

-- 9. REACTIVAR CONSTRAINTS
-- ============================================================================
PROMPT 🔐 Reactivando constraints...

BEGIN
  FOR rec IN (SELECT constraint_name, table_name
              FROM user_constraints
              WHERE constraint_type = 'R'
              AND table_name IN ('VIAJES', 'RESERVAS', 'PAGOS', 'CALIFICACIONES',
                                 'DOCUMENTOS', 'VEHICULOS', 'USUARIOS')) LOOP
    EXECUTE IMMEDIATE 'ALTER TABLE ' || rec.table_name ||
                      ' ENABLE CONSTRAINT ' || rec.constraint_name;
  END LOOP;
END;
/

-- 10. VERIFICACIÓN FINAL
-- ============================================================================
PROMPT
PROMPT ╔═══════════════════════════════════════════════════════════════╗
PROMPT ║              ✅ DATOS DE PRUEBA CREADOS                       ║
PROMPT ╚═══════════════════════════════════════════════════════════════╝

PROMPT
PROMPT 📋 ROLES DISPONIBLES:
SELECT * FROM roles;

PROMPT
PROMPT 👥 USUARIOS CREADOS:
SELECT id_usuario, nombre, correo, id_rol FROM usuarios;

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
PROMPT Ahora puedes iniciar sesión en http://localhost:3000/login
PROMPT ═══════════════════════════════════════════════════════════════

-- ============================================================================
-- FIN DEL SCRIPT DE RESET
-- ============================================================================
