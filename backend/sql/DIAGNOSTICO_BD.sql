-- ================================================================
-- DIAGNOSTICO DE LA BASE DE DATOS - Car4You
-- Solo LECTURA. No modifica nada. Ejecutar con Run Script (F5).
-- Copia/pega TODO el resultado para analizarlo.
-- ================================================================
SET SERVEROUTPUT ON
SET PAGESIZE 200
SET LINESIZE 200

prompt ===== 1) TABLAS DEL USUARIO =====
SELECT table_name FROM user_tables ORDER BY table_name;

prompt ===== 2) COLUMNAS POR TABLA =====
SELECT table_name, column_name, data_type, nullable
FROM user_tab_columns
ORDER BY table_name, column_id;

prompt ===== 3) CONTEO DE FILAS (clave para ver perdida de datos) =====
-- Si alguna tabla no existe, su linea fallara; ignora ese error.
SELECT 'TIPOS_ROLES' t, COUNT(*) n FROM TIPOS_ROLES
UNION ALL SELECT 'CIUDADES', COUNT(*) FROM CIUDADES
UNION ALL SELECT 'MARCAS_VEHICULOS', COUNT(*) FROM MARCAS_VEHICULOS
UNION ALL SELECT 'METODOS_PAGO', COUNT(*) FROM METODOS_PAGO
UNION ALL SELECT 'ESTADOS_VIAJE', COUNT(*) FROM ESTADOS_VIAJE
UNION ALL SELECT 'ESTADOS_RESERVA', COUNT(*) FROM ESTADOS_RESERVA
UNION ALL SELECT 'ESTADOS_PAGO', COUNT(*) FROM ESTADOS_PAGO
UNION ALL SELECT 'USUARIOS', COUNT(*) FROM USUARIOS
UNION ALL SELECT 'VEHICULOS', COUNT(*) FROM VEHICULOS
UNION ALL SELECT 'VIAJES', COUNT(*) FROM VIAJES
UNION ALL SELECT 'RESERVAS', COUNT(*) FROM RESERVAS
UNION ALL SELECT 'PAGOS', COUNT(*) FROM PAGOS
UNION ALL SELECT 'CALIFICACIONES', COUNT(*) FROM CALIFICACIONES;

prompt ===== 4) SECUENCIAS EXISTENTES =====
SELECT sequence_name, last_number FROM user_sequences ORDER BY sequence_name;

prompt ===== 5) TRIGGERS EXISTENTES (ver duplicados *_BI vs *_TRG) =====
SELECT trigger_name, table_name, status FROM user_triggers ORDER BY table_name, trigger_name;

prompt ===== 6) INDICES EXISTENTES =====
SELECT index_name, table_name, uniqueness FROM user_indexes ORDER BY table_name, index_name;

prompt ===== 7) CONSTRAINTS (PK/FK/CHECK/UNIQUE) =====
SELECT table_name, constraint_name, constraint_type, status
FROM user_constraints
WHERE constraint_type IN ('P','R','C','U')
ORDER BY table_name, constraint_type;

prompt ===== FIN DEL DIAGNOSTICO =====
