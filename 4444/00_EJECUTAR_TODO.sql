-- ============================================================================
-- 🚀 SCRIPT MAESTRO: Ejecutar todos los cambios de BD
-- ============================================================================
-- Descripción: Script principal que ejecuta todos los scripts en orden correcto
-- Fecha: 2026-05-22
-- Versión: 1.0
--
-- ⚠️ IMPORTANTE: Ejecuta todos los scripts en ESTE orden
-- ============================================================================

SET ECHO ON;
SET TIMING ON;
SET PAGESIZE 100;

-- ============================================================================
-- 1️⃣ PASO 1: Verificar/Crear tabla de vehículos (PREREQUISITO)
-- ============================================================================
PROMPT ================================================================================
PROMPT 1️⃣ Verificando tabla vehiculos...
PROMPT ================================================================================

@03_VERIFICAR_TABLA_VEHICULOS.sql

-- ============================================================================
-- 2️⃣ PASO 2: Crear tabla de solicitudes de cambio de rol
-- ============================================================================
PROMPT ================================================================================
PROMPT 2️⃣ Creando tabla solicitudes_cambio_rol...
PROMPT ================================================================================

@01_CREAR_TABLA_SOLICITUDES_ROL.sql

-- ============================================================================
-- 3️⃣ PASO 3: Crear tabla de auditoría
-- ============================================================================
PROMPT ================================================================================
PROMPT 3️⃣ Creando tabla de auditoría...
PROMPT ================================================================================

@02_CREAR_TABLA_AUDITORIA_SOLICITUDES.sql

-- ============================================================================
-- ✅ VERIFICACIÓN FINAL
-- ============================================================================
PROMPT ================================================================================
PROMPT ✅ VERIFICACIÓN FINAL
PROMPT ================================================================================

-- Ver todas las tablas creadas
PROMPT
PROMPT 📋 Tablas creadas:
SELECT table_name FROM user_tables WHERE table_name IN ('VEHICULOS', 'SOLICITUDES_CAMBIO_ROL', 'AUDITORIA_SOLICITUDES_ROL');

-- Ver todas las secuencias
PROMPT
PROMPT 🔢 Secuencias creadas:
SELECT sequence_name FROM user_sequences WHERE sequence_name LIKE '%SOLICITUD%' OR sequence_name LIKE '%AUDITORIA%' OR sequence_name LIKE '%VEHICULO%';

-- Ver todos los índices
PROMPT
PROMPT 📑 Índices creados:
SELECT index_name, table_name FROM user_indexes WHERE table_name IN ('VEHICULOS', 'SOLICITUDES_CAMBIO_ROL', 'AUDITORIA_SOLICITUDES_ROL');

-- Ver todos los triggers
PROMPT
PROMPT ⚙️ Triggers creados:
SELECT trigger_name, table_name FROM user_triggers WHERE table_name IN ('VEHICULOS', 'SOLICITUDES_CAMBIO_ROL', 'AUDITORIA_SOLICITUDES_ROL');

-- ============================================================================
-- 📝 RESUMEN
-- ============================================================================
PROMPT
PROMPT ================================================================================
PROMPT 🎉 SETUP COMPLETADO
PROMPT ================================================================================
PROMPT
PROMPT ✅ Tablas creadas:
PROMPT    - solicitudes_cambio_rol (solicitudes de cambio de rol)
PROMPT    - auditoria_solicitudes_rol (auditoría de cambios)
PROMPT    - vehiculos (tabla de vehículos - verificada)
PROMPT
PROMPT ✅ Secuencias creadas:
PROMPT    - seq_solicitud_cambio_rol
PROMPT    - seq_auditoria_solicitud
PROMPT    - seq_vehiculo (si no existía)
PROMPT
PROMPT ✅ Índices creados:
PROMPT    - idx_solicitud_estado
PROMPT    - idx_solicitud_usuario
PROMPT    - idx_solicitud_usuario_estado
PROMPT    - idx_solicitud_fecha
PROMPT    - idx_auditoria_solicitud
PROMPT    - idx_auditoria_fecha
PROMPT    - idx_auditoria_tipo
PROMPT
PROMPT ✅ Triggers creados:
PROMPT    - trg_solicitud_id (auto-increment)
PROMPT    - trg_auditoria_id (auto-increment)
PROMPT    - trg_registrar_cambios_solicitud (auditoría)
PROMPT    - trg_vehiculo_id (auto-increment)
PROMPT
PROMPT ================================================================================
PROMPT
PROMPT 🚀 Ahora puedes:
PROMPT    1. Ejecutar los endpoints del backend
PROMPT    2. Crear los componentes del frontend
PROMPT    3. Probar el sistema end-to-end
PROMPT
PROMPT ================================================================================

-- Commit de todos los cambios
COMMIT;

PROMPT
PROMPT ✅ Cambios confirmados en la base de datos
PROMPT

-- Fin del script maestro
