-- ================================================================
-- 00 - EJECUTAR TODO (RESET LIMPIO PARA DEMO) - Car4You
-- ----------------------------------------------------------------
-- Deja la base en un estado limpio y poblado para la exposicion.
-- Ejecuta en orden:
--     01_LIMPIAR_TABLAS      -> vacia las tablas (mantiene estructura)
--     05_DATOS_INICIALES     -> catalogos (roles, ciudades, etc.)
--     06_DATOS_PRUEBA_COMPLETO -> datos de prueba realistas
--     07_MEJORAS_ESQUEMA     -> secuencias+triggers, FKs, CHECKs, indices
--
-- REQUISITO: las tablas ya deben existir (02_CREAR_TABLAS y 03_CREAR_INDICES
-- ya ejecutados antes). Si NO existen, ejecuta primero 02 y 03.
--
-- COMO EJECUTAR EN SQL DEVELOPER:
--   1. Conectate como C##PPI.
--   2. Abre ESTE archivo (00_EJECUTAR_TODO.sql).
--   3. Pulsa "Run Script" (F5), NO "Run Statement" (Ctrl+Enter).
--
-- Los @@ resuelven la ruta relativa a este archivo, asi que mantenlo
-- en la misma carpeta que los demas scripts (backend/sql).
-- ================================================================

SET SERVEROUTPUT ON
SET DEFINE OFF
CLEAR SCREEN

prompt ################################################
prompt #   Car4You - RESET LIMPIO DE BASE DE DATOS   #
prompt ################################################
prompt

prompt >>> Paso 1/4: Limpiando tablas...
@@01_LIMPIAR_TABLAS.sql

prompt >>> Paso 2/4: Cargando catalogos (datos iniciales)...
@@05_DATOS_INICIALES.sql

prompt >>> Paso 3/4: Cargando datos de prueba...
@@06_DATOS_PRUEBA_COMPLETO.sql

prompt >>> Paso 4/4: Aplicando mejoras de esquema...
@@07_MEJORAS_ESQUEMA.sql

prompt >>> Paso 4b: Asegurando columnas de lugar y coordenadas en VIAJES...
-- Idempotente: si las columnas ya existen, Oracle lanza ORA-01430 (ignorable).
-- El backend tambien las crea al arrancar (ensureViajesSchema en lib/db.ts).
@@07_ALTER_VIAJES_LUGAR.sql
@@08_ALTER_VIAJES_COORDS.sql

prompt >>> Paso 4c: Sembrando catalogos completos (marcas, ciudades, metodos)...
@@15_SEED_CATALOGOS.sql

-- ================================================================
-- VERIFICACION FINAL: conteo de filas por tabla
-- ================================================================
prompt
prompt ================================================
prompt |          VERIFICACION (conteo de filas)       |
prompt ================================================

SELECT 'TIPOS_ROLES'        AS TABLA, COUNT(*) AS FILAS FROM TIPOS_ROLES
UNION ALL SELECT 'CIUDADES',            COUNT(*) FROM CIUDADES
UNION ALL SELECT 'MARCAS_VEHICULOS',    COUNT(*) FROM MARCAS_VEHICULOS
UNION ALL SELECT 'METODOS_PAGO',        COUNT(*) FROM METODOS_PAGO
UNION ALL SELECT 'ESTADOS_VIAJE',       COUNT(*) FROM ESTADOS_VIAJE
UNION ALL SELECT 'ESTADOS_RESERVA',     COUNT(*) FROM ESTADOS_RESERVA
UNION ALL SELECT 'ESTADOS_PAGO',        COUNT(*) FROM ESTADOS_PAGO
UNION ALL SELECT 'USUARIOS',            COUNT(*) FROM USUARIOS
UNION ALL SELECT 'VEHICULOS',           COUNT(*) FROM VEHICULOS
UNION ALL SELECT 'VIAJES',              COUNT(*) FROM VIAJES
UNION ALL SELECT 'RESERVAS',            COUNT(*) FROM RESERVAS
UNION ALL SELECT 'PAGOS',               COUNT(*) FROM PAGOS
UNION ALL SELECT 'CALIFICACIONES',      COUNT(*) FROM CALIFICACIONES
UNION ALL SELECT 'SOLICITUDES_CAMBIO_ROL', COUNT(*) FROM SOLICITUDES_CAMBIO_ROL
ORDER BY TABLA;

prompt
prompt ################################################
prompt #   RESET COMPLETADO - Base lista para demo   #
prompt ################################################
