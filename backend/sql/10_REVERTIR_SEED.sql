-- ================================================================
-- 10 - REVERTIR el SEED DEMO (09) - Car4You
-- ----------------------------------------------------------------
-- Borra SOLO las filas que inserto el seed demo, en orden seguro
-- (hijos antes que padres). No toca otros datos. Idempotente.
-- Ejecutar como C##PPI con Run Script (F5).
-- ================================================================
SET SERVEROUTPUT ON
SET DEFINE OFF

DECLARE
  v_correos SYS.ODCIVARCHAR2LIST := SYS.ODCIVARCHAR2LIST(
    'admin@car4you.com','conductor@car4you.com',
    'pasajero1@car4you.com','pasajero2@car4you.com');
  v_viajes SYS.ODCINUMBERLIST;
  v_usuarios SYS.ODCINUMBERLIST;
BEGIN
  -- IDs de los usuarios demo (si existen)
  SELECT ID_USUARIO BULK COLLECT INTO v_usuarios
  FROM USUARIOS WHERE CORREO IN (SELECT COLUMN_VALUE FROM TABLE(v_correos));

  -- Viajes demo (del conductor demo, ruta Medellin->Bogota)
  SELECT ID_VIAJE BULK COLLECT INTO v_viajes
  FROM VIAJES WHERE ORIGEN='Medellin' AND DESTINO='Bogota'
    AND ID_CONDUCTOR IN (SELECT ID_USUARIO FROM USUARIOS WHERE CORREO='conductor@car4you.com');

  IF v_viajes.COUNT > 0 THEN
    DELETE FROM CALIFICACIONES WHERE ID_VIAJE IN (SELECT COLUMN_VALUE FROM TABLE(v_viajes));
    DELETE FROM PAGOS         WHERE ID_VIAJE IN (SELECT COLUMN_VALUE FROM TABLE(v_viajes));
    DELETE FROM RESERVAS      WHERE ID_VIAJE IN (SELECT COLUMN_VALUE FROM TABLE(v_viajes));
    DELETE FROM VIAJES        WHERE ID_VIAJE IN (SELECT COLUMN_VALUE FROM TABLE(v_viajes));
  END IF;

  DELETE FROM VEHICULOS WHERE PLACA='ABC123';
  DELETE FROM USUARIOS  WHERE CORREO IN (SELECT COLUMN_VALUE FROM TABLE(v_correos));

  -- Catalogos demo (solo los nombres que sembro el 09)
  DELETE FROM METODOS_PAGO    WHERE NOMBRE IN ('Efectivo','Tarjeta','Wallet');
  DELETE FROM ESTADOS_PAGO    WHERE NOMBRE IN ('Pendiente','Completado','Fallido');
  DELETE FROM ESTADOS_RESERVA WHERE NOMBRE IN ('Pendiente','Confirmada','Cancelada');
  DELETE FROM ESTADOS_VIAJE   WHERE NOMBRE IN ('Publicado','En curso','Completado','Cancelado');
  DELETE FROM CIUDADES        WHERE NOMBRE IN ('Medellin','Bogota','Cali');
  DELETE FROM TIPOS_ROLES     WHERE NOMBRE IN ('Pasajero','Conductor','Administrador');

  COMMIT;
  DBMS_OUTPUT.PUT_LINE('OK - Seed demo revertido.');
EXCEPTION
  WHEN OTHERS THEN
    -- Si un catalogo esta referenciado por datos NO demo, no forzar:
    ROLLBACK;
    DBMS_OUTPUT.PUT_LINE('AVISO: no se pudo borrar todo (hay datos que dependen). '||
                         'Detalle: '||SQLERRM);
END;
/
