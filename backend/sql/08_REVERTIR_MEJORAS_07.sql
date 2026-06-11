-- ================================================================
-- 08 - REVERTIR las MEJORAS del 07 - Car4You
-- ----------------------------------------------------------------
-- Quita SOLO los objetos que creo el 07_MEJORAS_ESQUEMA (escrito
-- contra el esquema equivocado). NO toca tus triggers/secuencias
-- originales (*_TRG, *_seq del DDL real en 4444).
--
-- Idempotente: ignora "no existe". Ejecutar con Run Script (F5).
-- ================================================================
SET SERVEROUTPUT ON

prompt --> Eliminando triggers duplicados (*_BI) creados por el 07...
BEGIN
  FOR t IN (
    SELECT trigger_name FROM user_triggers
    WHERE trigger_name IN (
      'TRG_TIPOS_ROLES_BI','TRG_ESTADOS_VIAJE_BI','TRG_ESTADOS_RESERVA_BI',
      'TRG_ESTADOS_PAGO_BI','TRG_METODOS_PAGO_BI','TRG_MARCAS_VEHICULOS_BI',
      'TRG_CIUDADES_BI','TRG_USUARIOS_BI','TRG_DOCUMENTOS_USUARIO_BI',
      'TRG_VEHICULOS_BI','TRG_VIAJES_BI','TRG_RESERVAS_BI','TRG_PAGOS_BI',
      'TRG_CALIFICACIONES_BI','TRG_SOLICITUDES_ROL_BI',
      'TRG_AUDITORIA_USUARIOS_BI','TRG_AUDITORIA_SOLICITUDES_BI')
  ) LOOP
    EXECUTE IMMEDIATE 'DROP TRIGGER ' || t.trigger_name;
  END LOOP;
END;
/

prompt --> Eliminando secuencias duplicadas (SEQ_*) creadas por el 07...
BEGIN
  FOR s IN (
    SELECT sequence_name FROM user_sequences
    WHERE sequence_name IN (
      'SEQ_TIPOS_ROLES','SEQ_ESTADOS_VIAJE','SEQ_ESTADOS_RESERVA',
      'SEQ_ESTADOS_PAGO','SEQ_METODOS_PAGO','SEQ_MARCAS_VEHICULOS',
      'SEQ_CIUDADES','SEQ_USUARIOS','SEQ_DOCUMENTOS_USUARIO','SEQ_VEHICULOS',
      'SEQ_VIAJES','SEQ_RESERVAS','SEQ_PAGOS','SEQ_CALIFICACIONES',
      'SEQ_SOLICITUDES_ROL','SEQ_AUDITORIA_USUARIOS','SEQ_AUDITORIA_SOLICITUDES')
  ) LOOP
    EXECUTE IMMEDIATE 'DROP SEQUENCE ' || s.sequence_name;
  END LOOP;
END;
/

prompt --> Eliminando CHECK/FK/UNIQUE que alcanzo a agregar el 07...
BEGIN
  FOR c IN (
    SELECT table_name, constraint_name FROM user_constraints
    WHERE constraint_name IN (
      'CHK_USUARIOS_ACTIVO','CHK_USUARIOS_VERIFICADO','CHK_USUARIOS_GENERO',
      'CHK_VEHICULOS_ACTIVO','CHK_VEHICULOS_VERIFICADO','CHK_VIAJES_ACTIVO',
      'CHK_DOCUMENTOS_VERIFICADO','CHK_CALIF_DISTINTO','UQ_CALIF_VIAJE',
      'FK_SOLICITUDES_ROL_ACTUAL','FK_SOLICITUDES_ROL_SOLICITADO')
  ) LOOP
    EXECUTE IMMEDIATE 'ALTER TABLE ' || c.table_name ||
                      ' DROP CONSTRAINT ' || c.constraint_name;
  END LOOP;
END;
/

prompt --> Recreando indice funcional de correo (por si el 07 lo borro)...
BEGIN
  EXECUTE IMMEDIATE 'CREATE INDEX IDX_USUARIOS_CORREO ON USUARIOS(LOWER(CORREO))';
EXCEPTION WHEN OTHERS THEN
  -- ORA-00955: nombre ya en uso (ya existe) -> ok
  IF SQLCODE != -955 THEN RAISE; END IF;
END;
/

COMMIT;
prompt ================================================
prompt |   Reversion del 07 completada                 |
prompt ================================================
SELECT 'OK - objetos del 07 revertidos' AS STATUS FROM DUAL;
