-- ================================================================
-- 12 - REVERTIR el SEED de credenciales (11) - Car4You
-- Borra SOLO lo que inserto el 11 (usuarios juan/carlos/admin@email.com
-- y su viaje/reserva/pago/calificacion + vehiculo XYZ789), en orden
-- seguro. No toca catalogos ni otros datos. Idempotente.
-- Ejecutar como C##PPI con Run Script (F5).
-- ================================================================
SET SERVEROUTPUT ON
SET DEFINE OFF

DECLARE
  v_viajes SYS.ODCINUMBERLIST;
BEGIN
  SELECT ID_VIAJE BULK COLLECT INTO v_viajes
  FROM VIAJES WHERE ORIGEN='Medellin' AND DESTINO='Bogota'
    AND ID_CONDUCTOR IN (SELECT ID_USUARIO FROM USUARIOS WHERE CORREO='carlos@email.com');

  IF v_viajes.COUNT > 0 THEN
    DELETE FROM CALIFICACIONES WHERE ID_VIAJE IN (SELECT COLUMN_VALUE FROM TABLE(v_viajes));
    DELETE FROM PAGOS          WHERE ID_VIAJE IN (SELECT COLUMN_VALUE FROM TABLE(v_viajes));
    DELETE FROM RESERVAS       WHERE ID_VIAJE IN (SELECT COLUMN_VALUE FROM TABLE(v_viajes));
    DELETE FROM VIAJES         WHERE ID_VIAJE IN (SELECT COLUMN_VALUE FROM TABLE(v_viajes));
  END IF;

  DELETE FROM VEHICULOS WHERE PLACA='XYZ789';
  DELETE FROM USUARIOS  WHERE CORREO IN ('juan@email.com','carlos@email.com','admin@email.com');

  COMMIT;
  DBMS_OUTPUT.PUT_LINE('OK - Seed de credenciales revertido.');
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    DBMS_OUTPUT.PUT_LINE('AVISO: no se pudo borrar todo (datos dependientes). '||SQLERRM);
END;
/
