-- ================================================================
-- 09 - SEED DE DATOS DEMO - Car4You  (ESQUEMA REAL)
-- ----------------------------------------------------------------
-- Generado contra el ESQUEMA REAL desplegado (el que usa el backend:
-- ID_ROL, ID_ESTADO, ID_METODO, etc.), confirmado por diagnostico.
-- NO usa la carpeta backend/sql 02-07 (esquema equivocado).
--
-- Caracteristicas:
--   * NO destructivo: solo inserta. No hace TRUNCATE/DROP/DELETE.
--   * Idempotente: si ya hay datos, no los duplica (MERGE / guards).
--   * Respeta tu autoincremento real:
--       - Catalogos/USUARIOS/VEHICULOS: triggers (omito o doy ID y el
--         trigger respeta lo que mando).
--       - VIAJES/RESERVAS/PAGOS/CALIFICACIONES: columnas IDENTITY (NO
--         mando ID; capturo el generado con RETURNING).
--
-- Login de demo (todos): contrasena = Demo1234  (hash bcrypt real)
--
-- Ejecutar como C##PPI con Run Script (F5).
-- Reverso: 10_REVERTIR_SEED.sql
-- ================================================================
SET SERVEROUTPUT ON
SET DEFINE OFF

DECLARE
  c_pass CONSTANT VARCHAR2(255) := '$2b$10$7WOnWUMUXuXwq18V2cVgWO9LZokQIXMcHF10/fHsgDRSFDEgcQ71O';

  v_rol_pas   NUMBER; v_rol_con NUMBER; v_rol_adm NUMBER;
  v_cd_med    NUMBER; v_cd_bog  NUMBER;
  v_ev_pub    NUMBER; v_ev_comp NUMBER;
  v_er_pend   NUMBER; v_er_conf NUMBER;
  v_ep_comp   NUMBER;
  v_met_efe   NUMBER;
  v_marca     NUMBER; v_marca_nom VARCHAR2(100);
  v_u_adm     NUMBER; v_u_con NUMBER; v_u_pas1 NUMBER; v_u_pas2 NUMBER;
  v_veh       NUMBER;
  v_viaje     NUMBER;
  v_id        NUMBER;
  v_n         NUMBER;
BEGIN
  ----------------------------------------------------------------
  -- 1) CATALOGOS (MERGE por NOMBRE: no duplica)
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
  MERGE INTO CIUDADES t USING (SELECT 'Cali' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DEPARTAMENTO,PAIS,ACTIVO) VALUES ('Cali','Valle del Cauca','Colombia',1);

  MERGE INTO ESTADOS_VIAJE t USING (SELECT 'Publicado' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION) VALUES ('Publicado','Viaje disponible');
  MERGE INTO ESTADOS_VIAJE t USING (SELECT 'En curso' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION) VALUES ('En curso','Viaje en progreso');
  MERGE INTO ESTADOS_VIAJE t USING (SELECT 'Completado' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION) VALUES ('Completado','Viaje finalizado');
  MERGE INTO ESTADOS_VIAJE t USING (SELECT 'Cancelado' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION) VALUES ('Cancelado','Viaje cancelado');

  MERGE INTO ESTADOS_RESERVA t USING (SELECT 'Pendiente' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION) VALUES ('Pendiente','Reserva por confirmar');
  MERGE INTO ESTADOS_RESERVA t USING (SELECT 'Confirmada' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION) VALUES ('Confirmada','Reserva confirmada');
  MERGE INTO ESTADOS_RESERVA t USING (SELECT 'Cancelada' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION) VALUES ('Cancelada','Reserva cancelada');

  MERGE INTO ESTADOS_PAGO t USING (SELECT 'Pendiente' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION) VALUES ('Pendiente','Pago por procesar');
  MERGE INTO ESTADOS_PAGO t USING (SELECT 'Completado' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION) VALUES ('Completado','Pago realizado');
  MERGE INTO ESTADOS_PAGO t USING (SELECT 'Fallido' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION) VALUES ('Fallido','Pago rechazado');

  MERGE INTO METODOS_PAGO t USING (SELECT 'Efectivo' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION,ACTIVO) VALUES ('Efectivo','Pago en efectivo',1);
  MERGE INTO METODOS_PAGO t USING (SELECT 'Tarjeta' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION,ACTIVO) VALUES ('Tarjeta','Tarjeta credito/debito',1);
  MERGE INTO METODOS_PAGO t USING (SELECT 'Wallet' n FROM dual) s ON (t.NOMBRE=s.n)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,DESCRIPCION,ACTIVO) VALUES ('Wallet','Billetera digital',1);

  -- Capturar IDs de catalogos
  SELECT ID_ROL INTO v_rol_pas FROM TIPOS_ROLES WHERE NOMBRE='Pasajero';
  SELECT ID_ROL INTO v_rol_con FROM TIPOS_ROLES WHERE NOMBRE='Conductor';
  SELECT ID_ROL INTO v_rol_adm FROM TIPOS_ROLES WHERE NOMBRE='Administrador';
  SELECT ID_CIUDAD INTO v_cd_med FROM CIUDADES WHERE NOMBRE='Medellin';
  SELECT ID_CIUDAD INTO v_cd_bog FROM CIUDADES WHERE NOMBRE='Bogota';
  SELECT ID_ESTADO INTO v_ev_pub  FROM ESTADOS_VIAJE   WHERE NOMBRE='Publicado';
  SELECT ID_ESTADO INTO v_ev_comp FROM ESTADOS_VIAJE   WHERE NOMBRE='Completado';
  SELECT ID_ESTADO INTO v_er_pend FROM ESTADOS_RESERVA WHERE NOMBRE='Pendiente';
  SELECT ID_ESTADO INTO v_er_conf FROM ESTADOS_RESERVA WHERE NOMBRE='Confirmada';
  SELECT ID_ESTADO INTO v_ep_comp FROM ESTADOS_PAGO    WHERE NOMBRE='Completado';
  SELECT ID_METODO INTO v_met_efe FROM METODOS_PAGO    WHERE NOMBRE='Efectivo';

  ----------------------------------------------------------------
  -- 2) USUARIOS (MERGE por CORREO). Trigger asigna ID_USUARIO.
  ----------------------------------------------------------------
  MERGE INTO USUARIOS t USING (SELECT 'admin@car4you.com' c FROM dual) s ON (t.CORREO=s.c)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,CORREO,CONTRASENA,TELEFONO,ID_ROL,ACTIVO,VERIFICADO,GENERO,CIUDAD)
    VALUES ('Admin Car4You','admin@car4you.com',c_pass,'3000000000',v_rol_adm,1,1,'M','Medellin');
  MERGE INTO USUARIOS t USING (SELECT 'conductor@car4you.com' c FROM dual) s ON (t.CORREO=s.c)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,CORREO,CONTRASENA,TELEFONO,ID_ROL,ACTIVO,VERIFICADO,GENERO,CIUDAD)
    VALUES ('Carlos Conductor','conductor@car4you.com',c_pass,'3001111111',v_rol_con,1,1,'M','Medellin');
  MERGE INTO USUARIOS t USING (SELECT 'pasajero1@car4you.com' c FROM dual) s ON (t.CORREO=s.c)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,CORREO,CONTRASENA,TELEFONO,ID_ROL,ACTIVO,VERIFICADO,GENERO,CIUDAD)
    VALUES ('Ana Pasajera','pasajero1@car4you.com',c_pass,'3002222222',v_rol_pas,1,1,'F','Medellin');
  MERGE INTO USUARIOS t USING (SELECT 'pasajero2@car4you.com' c FROM dual) s ON (t.CORREO=s.c)
    WHEN NOT MATCHED THEN INSERT (NOMBRE,CORREO,CONTRASENA,TELEFONO,ID_ROL,ACTIVO,VERIFICADO,GENERO,CIUDAD)
    VALUES ('Luis Pasajero','pasajero2@car4you.com',c_pass,'3003333333',v_rol_pas,1,1,'M','Bogota');

  SELECT ID_USUARIO INTO v_u_adm  FROM USUARIOS WHERE CORREO='admin@car4you.com';
  SELECT ID_USUARIO INTO v_u_con  FROM USUARIOS WHERE CORREO='conductor@car4you.com';
  SELECT ID_USUARIO INTO v_u_pas1 FROM USUARIOS WHERE CORREO='pasajero1@car4you.com';
  SELECT ID_USUARIO INTO v_u_pas2 FROM USUARIOS WHERE CORREO='pasajero2@car4you.com';

  ----------------------------------------------------------------
  -- 3) VEHICULOS (MERGE por PLACA). Usa una MARCA existente.
  ----------------------------------------------------------------
  SELECT ID_MARCA, NOMBRE INTO v_marca, v_marca_nom
  FROM (SELECT ID_MARCA, NOMBRE FROM MARCAS_VEHICULOS ORDER BY ID_MARCA) WHERE ROWNUM=1;

  MERGE INTO VEHICULOS t USING (SELECT 'ABC123' p FROM dual) s ON (t.PLACA=s.p)
    WHEN NOT MATCHED THEN INSERT (ID_CONDUCTOR,PLACA,MARCA,ID_MARCA,MODELO,ANIO,COLOR,CAPACIDAD,ACTIVO)
    VALUES (v_u_con,'ABC123',v_marca_nom,v_marca,'Sedan',2020,'Gris',4,1);

  SELECT ID_VEHICULO INTO v_veh FROM VEHICULOS WHERE PLACA='ABC123';

  ----------------------------------------------------------------
  -- 4) VIAJE (sin trigger/identity: ID explicito = MAX+1, como la app)
  ----------------------------------------------------------------
  SELECT COUNT(*) INTO v_n FROM VIAJES WHERE ID_CONDUCTOR=v_u_con AND ORIGEN='Medellin' AND DESTINO='Bogota';
  IF v_n = 0 THEN
    SELECT NVL(MAX(ID_VIAJE),0)+1 INTO v_viaje FROM VIAJES;
    INSERT INTO VIAJES (ID_VIAJE,ID_CONDUCTOR,ID_VEHICULO,ORIGEN,DESTINO,ID_CIUDAD_ORIGEN,ID_CIUDAD_DESTINO,
                        PRECIO,DISTANCIA_KM,DURACION_MIN,ID_ESTADO_VIAJE,FECHA_INICIO)
    VALUES (v_viaje,v_u_con,v_veh,'Medellin','Bogota',v_cd_med,v_cd_bog,
            85000,415,540,v_ev_pub,SYSTIMESTAMP + 1);
  ELSE
    SELECT MIN(ID_VIAJE) INTO v_viaje FROM VIAJES WHERE ID_CONDUCTOR=v_u_con AND ORIGEN='Medellin' AND DESTINO='Bogota';
  END IF;

  ----------------------------------------------------------------
  -- 5) RESERVA, PAGO, CALIFICACION (ID explicito = MAX+1). Guard.
  ----------------------------------------------------------------
  SELECT COUNT(*) INTO v_n FROM RESERVAS WHERE ID_VIAJE=v_viaje AND ID_PASAJERO=v_u_pas1;
  IF v_n = 0 THEN
    SELECT NVL(MAX(ID_RESERVA),0)+1 INTO v_id FROM RESERVAS;
    INSERT INTO RESERVAS (ID_RESERVA,ID_VIAJE,ID_PASAJERO,CANTIDAD_PASAJEROS,ID_ESTADO_RESERVA)
    VALUES (v_id,v_viaje,v_u_pas1,1,v_er_conf);
  END IF;

  SELECT COUNT(*) INTO v_n FROM PAGOS WHERE ID_VIAJE=v_viaje AND ID_USUARIO=v_u_pas1;
  IF v_n = 0 THEN
    SELECT NVL(MAX(ID_PAGO),0)+1 INTO v_id FROM PAGOS;
    INSERT INTO PAGOS (ID_PAGO,ID_VIAJE,ID_USUARIO,ID_METODO_PAGO,MONTO,ID_ESTADO_PAGO)
    VALUES (v_id,v_viaje,v_u_pas1,v_met_efe,85000,v_ep_comp);
  END IF;

  SELECT COUNT(*) INTO v_n FROM CALIFICACIONES WHERE ID_VIAJE=v_viaje AND ID_CALIFICADOR=v_u_pas1;
  IF v_n = 0 THEN
    SELECT NVL(MAX(ID_CALIFICACION),0)+1 INTO v_id FROM CALIFICACIONES;
    INSERT INTO CALIFICACIONES (ID_CALIFICACION,ID_VIAJE,ID_CALIFICADOR,ID_CALIFICADO,CALIFICACION,COMENTARIO,TIPO_CALIFICACION)
    VALUES (v_id,v_viaje,v_u_pas1,v_u_con,5,'Excelente conductor, muy puntual','Conductor');
  END IF;

  COMMIT;
  DBMS_OUTPUT.PUT_LINE('OK - Seed demo aplicado. Login: cualquier correo @car4you.com / Demo1234');
END;
/

-- Verificacion rapida
SET PAGESIZE 100
SELECT 'TIPOS_ROLES' t, COUNT(*) n FROM TIPOS_ROLES
UNION ALL SELECT 'CIUDADES', COUNT(*) FROM CIUDADES
UNION ALL SELECT 'ESTADOS_VIAJE', COUNT(*) FROM ESTADOS_VIAJE
UNION ALL SELECT 'ESTADOS_RESERVA', COUNT(*) FROM ESTADOS_RESERVA
UNION ALL SELECT 'ESTADOS_PAGO', COUNT(*) FROM ESTADOS_PAGO
UNION ALL SELECT 'METODOS_PAGO', COUNT(*) FROM METODOS_PAGO
UNION ALL SELECT 'USUARIOS', COUNT(*) FROM USUARIOS
UNION ALL SELECT 'VEHICULOS', COUNT(*) FROM VEHICULOS
UNION ALL SELECT 'VIAJES', COUNT(*) FROM VIAJES
UNION ALL SELECT 'RESERVAS', COUNT(*) FROM RESERVAS
UNION ALL SELECT 'PAGOS', COUNT(*) FROM PAGOS
UNION ALL SELECT 'CALIFICACIONES', COUNT(*) FROM CALIFICACIONES;
