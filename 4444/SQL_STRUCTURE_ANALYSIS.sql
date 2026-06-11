-- ============================================================================
-- 📋 ANÁLISIS DE ESTRUCTURA - CAR4YOU DATABASE
-- ============================================================================
-- Este script analiza la estructura completa de las 13 tablas de la BD
-- Copia y pega este contenido en SQL Developer
-- ============================================================================

-- 1. LISTAR TODAS LAS TABLAS DEL USUARIO
-- ============================================================================
PROMPT ╔═══════════════════════════════════════════════════════════════╗
PROMPT ║                    TABLAS DE LA BASE DE DATOS                 ║
PROMPT ╚═══════════════════════════════════════════════════════════════╝

SELECT TABLE_NAME, NUM_ROWS, LAST_ANALYZED
FROM USER_TABLES
ORDER BY TABLE_NAME;

-- 2. ESTRUCTURA DETALLADA DE CADA TABLA
-- ============================================================================
PROMPT
PROMPT ╔═══════════════════════════════════════════════════════════════╗
PROMPT ║              ESTRUCTURA COMPLETA DE TABLAS                    ║
PROMPT ╚═══════════════════════════════════════════════════════════════╝

-- TABLA 1: ROLES/TIPOS_ROLES
PROMPT
PROMPT ─────────────────────────────────────────────────────────────
PROMPT TABLA: ROLES (o TIPOS_ROLES)
PROMPT ─────────────────────────────────────────────────────────────
DESC roles;

-- TABLA 2: USUARIOS
PROMPT
PROMPT ─────────────────────────────────────────────────────────────
PROMPT TABLA: USUARIOS
PROMPT ─────────────────────────────────────────────────────────────
DESC usuarios;

-- TABLA 3: CIUDADES
PROMPT
PROMPT ─────────────────────────────────────────────────────────────
PROMPT TABLA: CIUDADES
PROMPT ─────────────────────────────────────────────────────────────
DESC ciudades;

-- TABLA 4: DEPARTAMENTOS
PROMPT
PROMPT ─────────────────────────────────────────────────────────────
PROMPT TABLA: DEPARTAMENTOS
PROMPT ─────────────────────────────────────────────────────────────
DESC departamentos;

-- TABLA 5: VEHÍCULOS
PROMPT
PROMPT ─────────────────────────────────────────────────────────────
PROMPT TABLA: VEHICULOS
PROMPT ─────────────────────────────────────────────────────────────
DESC vehiculos;

-- TABLA 6: VIAJES
PROMPT
PROMPT ─────────────────────────────────────────────────────────────
PROMPT TABLA: VIAJES
PROMPT ─────────────────────────────────────────────────────────────
DESC viajes;

-- TABLA 7: RESERVAS
PROMPT
PROMPT ─────────────────────────────────────────────────────────────
PROMPT TABLA: RESERVAS
PROMPT ─────────────────────────────────────────────────────────────
DESC reservas;

-- TABLA 8: PAGOS
PROMPT
PROMPT ─────────────────────────────────────────────────────────────
PROMPT TABLA: PAGOS
PROMPT ─────────────────────────────────────────────────────────────
DESC pagos;

-- TABLA 9: CALIFICACIONES
PROMPT
PROMPT ─────────────────────────────────────────────────────────────
PROMPT TABLA: CALIFICACIONES (o RATINGS)
PROMPT ─────────────────────────────────────────────────────────────
DESC calificaciones;

-- TABLA 10: DOCUMENTOS
PROMPT
PROMPT ─────────────────────────────────────────────────────────────
PROMPT TABLA: DOCUMENTOS
PROMPT ─────────────────────────────────────────────────────────────
DESC documentos;

-- TABLA 11: CONFIGURACION
PROMPT
PROMPT ─────────────────────────────────────────────────────────────
PROMPT TABLA: CONFIGURACION (o SETTINGS)
PROMPT ─────────────────────────────────────────────────────────────
DESC configuracion;

-- TABLA 12: HISTORIAL (o AUDIT)
PROMPT
PROMPT ─────────────────────────────────────────────────────────────
PROMPT TABLA: HISTORIAL (o AUDIT_LOG)
PROMPT ─────────────────────────────────────────────────────────────
DESC historial;

-- TABLA 13: (TABLA ADICIONAL)
PROMPT
PROMPT ─────────────────────────────────────────────────────────────
PROMPT TABLA: TABLA ADICIONAL
PROMPT ─────────────────────────────────────────────────────────────
-- DESC tabla_adicional; -- Descomentar cuando identifiques la tabla

-- 3. CONSTRAINTS Y RELACIONES
-- ============================================================================
PROMPT
PROMPT ╔═══════════════════════════════════════════════════════════════╗
PROMPT ║           CONSTRAINTS Y FOREIGN KEYS                          ║
PROMPT ╚═══════════════════════════════════════════════════════════════╝

SELECT
  CONSTRAINT_NAME,
  CONSTRAINT_TYPE,
  TABLE_NAME,
  R_CONSTRAINT_NAME
FROM USER_CONSTRAINTS
ORDER BY TABLE_NAME, CONSTRAINT_TYPE;

-- 4. ÍNDICES
-- ============================================================================
PROMPT
PROMPT ╔═══════════════════════════════════════════════════════════════╗
PROMPT ║                      ÍNDICES                                   ║
PROMPT ╚═══════════════════════════════════════════════════════════════╝

SELECT
  INDEX_NAME,
  TABLE_NAME,
  UNIQUENESS
FROM USER_INDEXES
WHERE TABLE_OWNER = USER
ORDER BY TABLE_NAME;

-- 5. SECUENCIAS (si existen)
-- ============================================================================
PROMPT
PROMPT ╔═══════════════════════════════════════════════════════════════╗
PROMPT ║                   SECUENCIAS                                   ║
PROMPT ╚═══════════════════════════════════════════════════════════════╝

SELECT
  SEQUENCE_NAME,
  MIN_VALUE,
  MAX_VALUE,
  INCREMENT_BY,
  LAST_NUMBER
FROM USER_SEQUENCES;

-- 6. DATOS ACTUALES
-- ============================================================================
PROMPT
PROMPT ╔═══════════════════════════════════════════════════════════════╗
PROMPT ║               DATOS ACTUALES EN LAS TABLAS                    ║
PROMPT ╚═══════════════════════════════════════════════════════════════╝

PROMPT Roles:
SELECT * FROM roles;

PROMPT
PROMPT Usuarios:
SELECT id_usuario, nombre, correo, id_rol FROM usuarios;

PROMPT
PROMPT Vehículos:
SELECT * FROM vehiculos;

PROMPT
PROMPT Viajes:
SELECT * FROM viajes;

-- ============================================================================
-- FIN DEL ANÁLISIS
-- ============================================================================
