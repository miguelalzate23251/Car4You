-- ================================================================
-- 11 - SEED DE CREDENCIALES + DATOS DEMO POR ROL - Car4You
-- ----------------------------------------------------------------
-- Crea/garantiza 3 usuarios con credenciales conocidas y datos de
-- soporte para probar las funcionalidades de cada rol desde el front.
--
-- CREDENCIALES (login real, hash bcrypt):
--   Pasajero : juan@email.com   / password123
--   Conductor: carlos@email.com / password123
--   Admin    : admin@email.com  / admin123
--
-- Esquema REAL (ID_ROL, ID_ESTADO, ID_METODO...). No usa backend/sql 02-07.
-- NO destructivo. Idempotente (MERGE + guards). Si el usuario ya existe,
-- ACTUALIZA su contrasena para que el login funcione.
-- IDs de VIAJES/RESERVAS/PAGOS/CALIFICACIONES = MAX+1 (como el backend).
-- Ejecutar como C##PPI con Run Script (F5). Reverso: 12_REVERTIR_SEED_CREDENCIALES.sql
-- ================================================================
SET SERVEROUTPUT ON
SET DEFINE OFF

DECLARE
  -- El backend compara la contrasena en TEXTO PLANO (user.CONTRASENA === password),
  -- NO usa bcrypt. Por eso se guardan en claro para que el login funcione.
  c_pass_user  CONSTANT VARCHAR2(255) := 'password123';
  c_pass_admin CONSTANT VARCHAR2(255) := 'admin123';

  v_rol_pas NUMBER; v_rol_con NUMBER; v_rol_adm NUMBER;
  v_cd_med NUMBER; v_cd_bog NUMBER;
  v_ev_pub NUMBER; v_er_conf NUMBER; v_ep_comp NUMBER; v_met_efe NUMBER;
  v_marca NUMBER; v_marca_nom VARCHAR2(100);
  v_u_juan NUMBER; v_u_carlos NUMBER; v_u_admin NUMBER;
  v_veh NUMBER; v_viaje NUMBER; v_id NUMBER; v_n NUMBER;
BEGIN
  ----------------------------------------------------------------
  -- 1) CATALOGOS (MERGE por NOMBRE; no duplica)
  ----------------------------------------------------------------
  MERGE INTO TIPOS_ROLES t USING (SELECT 'Pasajero' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION,ACTIVO) VALUES ('Pasajero','Usuario que busca transporte',1);
  MERGE INTO TIPOS_ROLES t USING (SELECT 'Conductor' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION,ACTIVO) VALUES ('Conductor','Usuario que ofrece transporte',1);
  MERGE INTO TIPOS_ROLES t USING (SELECT 'Administrador' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION,ACTIVO) VALUES ('Administrador','Administrador del sistema',1);

  MERGE INTO CIUDADES t USING (SELECT 'Medellin' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DEPARTAMENTO,PAIS,ACTIVO) VALUES ('Medellin','Antioquia','Colombia',1);
  MERGE INTO CIUDADES t USING (SELECT 'Bogota' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DEPARTAMENTO,PAIS,ACTIVO) VALUES ('Bogota','Cundinamarca','Colombia',1);

  MERGE INTO ESTADOS_VIAJE t USING (SELECT 'Publicado' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION) VALUES ('Publicado','Viaje disponible');
  MERGE INTO ESTADOS_RESERVA t USING (SELECT 'Confirmada' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION) VALUES ('Confirmada','Reserva confirmada');
  MERGE INTO ESTADOS_PAGO t USING (SELECT 'Completado' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION) VALUES ('Completado','Pago realizado');
  MERGE INTO METODOS_PAGO t USING (SELECT 'Efectivo' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION,ACTIVO) VALUES ('Efectivo','Pago en efectivo',1);

  SELECT ID_ROL INTO v_rol_pas FROM TIPOS_ROLES WHERE NOMBRE='Pasajero';
  SELECT ID_ROL INTO v_rol_con FROM TIPOS_ROLES WHERE NOMBRE='Conductor';
  SELECT ID_ROL INTO v_rol_adm FROM TIPOS_ROLES WHERE NOMBRE='Administrador';
  SELECT ID_CIUDAD INTO v_cd_med FROM CIUDADES WHERE NOMBRE='Medellin';
  SELECT ID_CIUDAD INTO v_cd_bog FROM CIUDADES WHERE NOMBRE='Bogota';
  SELECT ID_ESTADO INTO v_ev_pub  FROM ESTADOS_VIAJE   WHERE NOMBRE='Publicado';
  SELECT ID_ESTADO INTO v_er_conf FROM ESTADOS_RESERVA WHERE NOMBRE='Confirmada';
  SELECT ID_ESTADO INTO v_ep_comp FROM ESTADOS_PAGO    WHERE NOMBRE='Completado';
  SELECT ID_METODO INTO v_met_efe FROM METODOS_PAGO    WHERE NOMBRE='Efectivo';

  ----------------------------------------------------------------
  -- 2) USUARIOS con credenciales (MERGE; actualiza contrasena si existe)
  ----------------------------------------------------------------
  MERGE INTO USUARIOS t USING (SELECT 'juan@email.com' c FROM dual) s ON (t.CORREO=s.c)
    WHEN MATCHED THEN UPDATE SET t.CONTRASENA=c_pass_user, t.ID_ROL=v_rol_pas, t.ACTIVO=1, t.VERIFICADO=1
    WHEN NOT MATCHED THEN INSERT (NOMBRE,CORREO,CONTRASENA,TELEFONO,ID_ROL,ACTIVO,VERIFICADO,GENERO,CIUDAD)
      VALUES ('Juan Perez','juan@email.com',c_pass_user,'3002222222',v_rol_pas,1,1,'M','Medellin');

  MERGE INTO USUARIOS t USING (SELECT 'carlos@email.com' c FROM dual) s ON (t.CORREO=s.c)
    WHEN MATCHED THEN UPDATE SET t.CONTRASENA=c_pass_user, t.ID_ROL=v_rol_con, t.ACTIVO=1, t.VERIFICADO=1
    WHEN NOT MATCHED THEN INSERT (NOMBRE,CORREO,CONTRASENA,TELEFONO,ID_ROL,ACTIVO,VERIFICADO,GENERO,CIUDAD)
      VALUES ('Carlos Gomez','carlos@email.com',c_pass_user,'3001111111',v_rol_con,1,1,'M','Medellin');

  MERGE INTO USUARIOS t USING (SELECT 'admin@email.com' c FROM dual) s ON (t.CORREO=s.c)
    WHEN MATCHED THEN UPDATE SET t.CONTRASENA=c_pass_admin, t.ID_ROL=v_rol_adm, t.ACTIVO=1, t.VERIFICADO=1
    WHEN NOT MATCHED THEN INSERT (NOMBRE,CORREO,CONTRASENA,TELEFONO,ID_ROL,ACTIVO,VERIFICADO,GENERO,CIUDAD)
      VALUES ('Admin Car4You','admin@email.com',c_pass_admin,'3000000000',v_rol_adm,1,1,'M','Medellin');

  SELECT ID_USUARIO INTO v_u_juan   FROM USUARIOS WHERE CORREO='juan@email.com';
  SELECT ID_USUARIO INTO v_u_carlos FROM USUARIOS WHERE CORREO='carlos@email.com';
  SELECT ID_USUARIO INTO v_u_admin  FROM USUARIOS WHERE CORREO='admin@email.com';

  ----------------------------------------------------------------
  -- 3) VEHICULO del conductor (MERGE por PLACA; usa una MARCA existente)
  ----------------------------------------------------------------
  SELECT ID_MARCA, NOMBRE INTO v_marca, v_marca_nom
  FROM (SELECT ID_MARCA, NOMBRE FROM MARCAS_VEHICULOS ORDER BY ID_MARCA) WHERE ROWNUM=1;

  MERGE INTO VEHICULOS t USING (SELECT 'XYZ789' p FROM dual) s ON (t.PLACA=s.p)
    WHEN NOT MATCHED THEN INSERT (ID_CONDUCTOR,PLACA,MARCA,ID_MARCA,MODELO,ANIO,COLOR,CAPACIDAD,ACTIVO)
      VALUES (v_u_carlos,'XYZ789',v_marca_nom,v_marca,'Sedan',2021,'Blanco',4,1);
  SELECT ID_VEHICULO INTO v_veh FROM VEHICULOS WHERE PLACA='XYZ789';

  ----------------------------------------------------------------
  -- 4) VIAJE de carlos (ID = MAX+1)
  ----------------------------------------------------------------
  SELECT COUNT(*) INTO v_n FROM VIAJES WHERE ID_CONDUCTOR=v_u_carlos AND ORIGEN='Medellin' AND DESTINO='Bogota';
  IF v_n = 0 THEN
    SELECT NVL(MAX(ID_VIAJE),0)+1 INTO v_viaje FROM VIAJES;
    INSERT INTO VIAJES (ID_VIAJE,ID_CONDUCTOR,ID_VEHICULO,ORIGEN,DESTINO,ID_CIUDAD_ORIGEN,ID_CIUDAD_DESTINO,
                        PRECIO,DISTANCIA_KM,DURACION_MIN,ID_ESTADO_VIAJE,FECHA_INICIO)
    VALUES (v_viaje,v_u_carlos,v_veh,'Medellin','Bogota',v_cd_med,v_cd_bog,85000,415,540,v_ev_pub,SYSTIMESTAMP + 1);
  ELSE
    SELECT MIN(ID_VIAJE) INTO v_viaje FROM VIAJES WHERE ID_CONDUCTOR=v_u_carlos AND ORIGEN='Medellin' AND DESTINO='Bogota';
  END IF;

  ----------------------------------------------------------------
  -- 5) RESERVA + PAGO + CALIFICACION de juan (ID = MAX+1)
  ----------------------------------------------------------------
  SELECT COUNT(*) INTO v_n FROM RESERVAS WHERE ID_VIAJE=v_viaje AND ID_PASAJERO=v_u_juan;
  IF v_n = 0 THEN
    SELECT NVL(MAX(ID_RESERVA),0)+1 INTO v_id FROM RESERVAS;
    INSERT INTO RESERVAS (ID_RESERVA,ID_VIAJE,ID_PASAJERO,CANTIDAD_PASAJEROS,ID_ESTADO_RESERVA)
    VALUES (v_id,v_viaje,v_u_juan,1,v_er_conf);
  END IF;

  SELECT COUNT(*) INTO v_n FROM PAGOS WHERE ID_VIAJE=v_viaje AND ID_USUARIO=v_u_juan;
  IF v_n = 0 THEN
    SELECT NVL(MAX(ID_PAGO),0)+1 INTO v_id FROM PAGOS;
    INSERT INTO PAGOS (ID_PAGO,ID_VIAJE,ID_USUARIO,ID_METODO_PAGO,MONTO,ID_ESTADO_PAGO)
    VALUES (v_id,v_viaje,v_u_juan,v_met_efe,85000,v_ep_comp);
  END IF;

  SELECT COUNT(*) INTO v_n FROM CALIFICACIONES WHERE ID_VIAJE=v_viaje AND ID_CALIFICADOR=v_u_juan;
  IF v_n = 0 THEN
    SELECT NVL(MAX(ID_CALIFICACION),0)+1 INTO v_id FROM CALIFICACIONES;
    INSERT INTO CALIFICACIONES (ID_CALIFICACION,ID_VIAJE,ID_CALIFICADOR,ID_CALIFICADO,CALIFICACION,COMENTARIO,TIPO_CALIFICACION)
    VALUES (v_id,v_viaje,v_u_juan,v_u_carlos,5,'Excelente conductor, muy puntual','Conductor');
  END IF;

  COMMIT;
  DBMS_OUTPUT.PUT_LINE('OK - Credenciales y datos demo listos.');
  DBMS_OUTPUT.PUT_LINE('  juan@email.com / password123  (Pasajero)');
  DBMS_OUTPUT.PUT_LINE('  carlos@email.com / password123 (Conductor)');
  DBMS_OUTPUT.PUT_LINE('  admin@email.com / admin123     (Admin)');
END;
/

-- Verificacion
SET PAGESIZE 100
SELECT CORREO, ID_ROL, ACTIVO FROM USUARIOS WHERE CORREO IN ('juan@email.com','carlos@email.com','admin@email.com') ORDER BY CORREO;
SELECT 'USUARIOS' t, COUNT(*) n FROM USUARIOS
UNION ALL SELECT 'VEHICULOS', COUNT(*) FROM VEHICULOS
UNION ALL SELECT 'VIAJES', COUNT(*) FROM VIAJES
UNION ALL SELECT 'RESERVAS', COUNT(*) FROM RESERVAS
UNION ALL SELECT 'PAGOS', COUNT(*) FROM PAGOS
UNION ALL SELECT 'CALIFICACIONES', COUNT(*) FROM CALIFICACIONES;
