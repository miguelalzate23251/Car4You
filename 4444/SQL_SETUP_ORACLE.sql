/**
 * SCRIPT SQL PARA CONFIGURAR CAR4YOU EN ORACLE
 * Schema: C##PPI
 *
 * INSTRUCCIONES:
 * 1. Abre SQL Developer
 * 2. Conecta con usuario C##PPI
 * 3. Copia y pega TODO este contenido en la ventana SQL
 * 4. Ejecuta el script (Ctrl + Enter o click en botón "Run Script")
 * 5. Verifica que no haya errores
 *
 * Este script crea:
 * - 13 tablas base
 * - Secuencias para IDs
 * - Datos de prueba (1 usuario, 1 conductor, 1 pasajero)
 */

-- ============================================================================
-- 1️⃣ LIMPIAR TABLAS EXISTENTES (Opcional - descomenta si lo necesitas)
-- ============================================================================

-- DROP TABLE PAGOS CASCADE CONSTRAINTS;
-- DROP TABLE RESERVAS CASCADE CONSTRAINTS;
-- DROP TABLE VIAJES CASCADE CONSTRAINTS;
-- DROP TABLE VEHICULOS CASCADE CONSTRAINTS;
-- DROP TABLE CALIFICACIONES CASCADE CONSTRAINTS;
-- DROP TABLE USUARIOS CASCADE CONSTRAINTS;
-- DROP TABLE TIPOS_ROLES CASCADE CONSTRAINTS;
-- DROP TABLE CIUDADES CASCADE CONSTRAINTS;
-- DROP TABLE ESTADOS_VIAJE CASCADE CONSTRAINTS;
-- DROP TABLE ESTADOS_RESERVA CASCADE CONSTRAINTS;
-- DROP TABLE ESTADOS_PAGO CASCADE CONSTRAINTS;
-- DROP TABLE MARCAS_VEHICULOS CASCADE CONSTRAINTS;
-- DROP TABLE METODOS_PAGO CASCADE CONSTRAINTS;
-- DROP SEQUENCE seq_usuarios;
-- DROP SEQUENCE seq_viajes;
-- DROP SEQUENCE seq_vehiculos;
-- DROP SEQUENCE seq_reservas;
-- DROP SEQUENCE seq_pagos;

-- ============================================================================
-- 2️⃣ CREAR SECUENCIAS (Para generar IDs automáticamente)
-- ============================================================================

CREATE SEQUENCE seq_usuarios
  START WITH 1
  INCREMENT BY 1
  NOCACHE
  NOCYCLE;

CREATE SEQUENCE seq_viajes
  START WITH 1
  INCREMENT BY 1
  NOCACHE
  NOCYCLE;

CREATE SEQUENCE seq_vehiculos
  START WITH 1
  INCREMENT BY 1
  NOCACHE
  NOCYCLE;

CREATE SEQUENCE seq_reservas
  START WITH 1
  INCREMENT BY 1
  NOCACHE
  NOCYCLE;

CREATE SEQUENCE seq_pagos
  START WITH 1
  INCREMENT BY 1
  NOCACHE
  NOCYCLE;

-- ============================================================================
-- 3️⃣ CREAR TABLAS CATÁLOGO (Datos estáticos/referencia)
-- ============================================================================

-- TABLA: TIPOS_ROLES
CREATE TABLE TIPOS_ROLES (
  id_rol          NUMBER PRIMARY KEY,
  nombre          VARCHAR2(50) NOT NULL UNIQUE,
  descripcion     VARCHAR2(255),
  activo          NUMBER(1) DEFAULT 1 NOT NULL
);

INSERT INTO TIPOS_ROLES (id_rol, nombre, descripcion, activo)
VALUES (1, 'PASAJERO', 'Usuario que solicita viajes', 1);

INSERT INTO TIPOS_ROLES (id_rol, nombre, descripcion, activo)
VALUES (2, 'CONDUCTOR', 'Usuario que ofrece viajes', 1);

INSERT INTO TIPOS_ROLES (id_rol, nombre, descripcion, activo)
VALUES (3, 'ADMIN', 'Administrador del sistema', 1);

COMMIT;

-- TABLA: CIUDADES
CREATE TABLE CIUDADES (
  id_ciudad       NUMBER PRIMARY KEY,
  nombre          VARCHAR2(100) NOT NULL UNIQUE,
  departamento    VARCHAR2(100),
  pais            VARCHAR2(100) DEFAULT 'Colombia',
  activo          NUMBER(1) DEFAULT 1
);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, activo)
VALUES (1, 'Medellín', 'Antioquia', 'Colombia', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, activo)
VALUES (2, 'Bogotá', 'Cundinamarca', 'Colombia', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, activo)
VALUES (3, 'Cali', 'Valle del Cauca', 'Colombia', 1);

COMMIT;

-- TABLA: ESTADOS_VIAJE
CREATE TABLE ESTADOS_VIAJE (
  id_estado       NUMBER PRIMARY KEY,
  nombre          VARCHAR2(50) NOT NULL UNIQUE,
  descripcion     VARCHAR2(255)
);

INSERT INTO ESTADOS_VIAJE (id_estado, nombre, descripcion)
VALUES (1, 'PENDIENTE', 'En espera de aceptación');

INSERT INTO ESTADOS_VIAJE (id_estado, nombre, descripcion)
VALUES (2, 'ACTIVO', 'En progreso');

INSERT INTO ESTADOS_VIAJE (id_estado, nombre, descripcion)
VALUES (3, 'COMPLETADO', 'Finalizado correctamente');

INSERT INTO ESTADOS_VIAJE (id_estado, nombre, descripcion)
VALUES (4, 'CANCELADO', 'Cancelado por usuario o sistema');

COMMIT;

-- TABLA: ESTADOS_RESERVA
CREATE TABLE ESTADOS_RESERVA (
  id_estado       NUMBER PRIMARY KEY,
  nombre          VARCHAR2(50) NOT NULL UNIQUE,
  descripcion     VARCHAR2(255)
);

INSERT INTO ESTADOS_RESERVA (id_estado, nombre, descripcion)
VALUES (1, 'RESERVADA', 'Reserva confirmada');

INSERT INTO ESTADOS_RESERVA (id_estado, nombre, descripcion)
VALUES (2, 'EN_VIAJE', 'Durante el viaje');

INSERT INTO ESTADOS_RESERVA (id_estado, nombre, descripcion)
VALUES (3, 'COMPLETADA', 'Finalizada');

INSERT INTO ESTADOS_RESERVA (id_estado, nombre, descripcion)
VALUES (4, 'CANCELADA', 'Cancelada');

COMMIT;

-- TABLA: ESTADOS_PAGO
CREATE TABLE ESTADOS_PAGO (
  id_estado       NUMBER PRIMARY KEY,
  nombre          VARCHAR2(50) NOT NULL UNIQUE,
  descripcion     VARCHAR2(255)
);

INSERT INTO ESTADOS_PAGO (id_estado, nombre, descripcion)
VALUES (1, 'PENDIENTE', 'En espera de pago');

INSERT INTO ESTADOS_PAGO (id_estado, nombre, descripcion)
VALUES (2, 'COMPLETADO', 'Pagado');

INSERT INTO ESTADOS_PAGO (id_estado, nombre, descripcion)
VALUES (3, 'REEMBOLSADO', 'Reembolsado');

COMMIT;

-- TABLA: MARCAS_VEHICULOS
CREATE TABLE MARCAS_VEHICULOS (
  id_marca        NUMBER PRIMARY KEY,
  nombre          VARCHAR2(50) NOT NULL UNIQUE,
  pais_origen     VARCHAR2(50)
);

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen)
VALUES (1, 'Toyota', 'Japón');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen)
VALUES (2, 'Chevrolet', 'USA');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen)
VALUES (3, 'Renault', 'Francia');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen)
VALUES (4, 'Hyundai', 'Corea');

COMMIT;

-- TABLA: METODOS_PAGO
CREATE TABLE METODOS_PAGO (
  id_metodo       NUMBER PRIMARY KEY,
  nombre          VARCHAR2(50) NOT NULL UNIQUE,
  descripcion     VARCHAR2(255),
  activo          NUMBER(1) DEFAULT 1
);

INSERT INTO METODOS_PAGO (id_metodo, nombre, descripcion, activo)
VALUES (1, 'TARJETA_CREDITO', 'Pago con tarjeta de crédito', 1);

INSERT INTO METODOS_PAGO (id_metodo, nombre, descripcion, activo)
VALUES (2, 'TARJETA_DEBITO', 'Pago con tarjeta de débito', 1);

INSERT INTO METODOS_PAGO (id_metodo, nombre, descripcion, activo)
VALUES (3, 'BILLETERA_DIGITAL', 'Pago con billetera digital', 1);

INSERT INTO METODOS_PAGO (id_metodo, nombre, descripcion, activo)
VALUES (4, 'EFECTIVO', 'Pago en efectivo al conductor', 1);

COMMIT;

-- ============================================================================
-- 4️⃣ CREAR TABLAS PRINCIPALES
-- ============================================================================

-- TABLA: USUARIOS (Tabla principal)
CREATE TABLE USUARIOS (
  id_usuario      NUMBER PRIMARY KEY,
  nombre          VARCHAR2(100) NOT NULL,
  correo          VARCHAR2(100) NOT NULL UNIQUE,
  contrasena      VARCHAR2(255) NOT NULL,
  telefono        VARCHAR2(20),
  fotografia      BLOB,
  id_rol          NUMBER NOT NULL,
  activo          NUMBER(1) DEFAULT 1,
  verificado      NUMBER(1) DEFAULT 0,
  created_at      TIMESTAMP DEFAULT SYSTIMESTAMP,
  updated_at      TIMESTAMP DEFAULT SYSTIMESTAMP,
  CONSTRAINT fk_usuarios_roles FOREIGN KEY (id_rol) REFERENCES TIPOS_ROLES(id_rol)
);

-- TABLA: VEHICULOS
CREATE TABLE VEHICULOS (
  id_vehiculo     NUMBER PRIMARY KEY,
  id_conductor    NUMBER NOT NULL,
  placa           VARCHAR2(20) NOT NULL UNIQUE,
  marca           VARCHAR2(50) NOT NULL,
  id_marca        NUMBER,
  modelo          VARCHAR2(50) NOT NULL,
  anio            NUMBER(4) NOT NULL,
  color           VARCHAR2(50),
  capacidad       NUMBER(2) DEFAULT 4,
  fotografia      BLOB,
  documentacion   BLOB,
  activo          NUMBER(1) DEFAULT 1,
  created_at      TIMESTAMP DEFAULT SYSTIMESTAMP,
  updated_at      TIMESTAMP DEFAULT SYSTIMESTAMP,
  CONSTRAINT fk_vehiculos_conductor FOREIGN KEY (id_conductor) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_vehiculos_marca FOREIGN KEY (id_marca) REFERENCES MARCAS_VEHICULOS(id_marca)
);

-- TABLA: VIAJES
CREATE TABLE VIAJES (
  id_viaje        NUMBER PRIMARY KEY,
  id_conductor    NUMBER NOT NULL,
  id_pasajero     NUMBER,
  id_vehiculo     NUMBER,
  origen          VARCHAR2(255) NOT NULL,
  destino         VARCHAR2(255) NOT NULL,
  id_ciudad_origen NUMBER,
  id_ciudad_destino NUMBER,
  precio          NUMBER(10, 2) NOT NULL,
  distancia_km    NUMBER(10, 2),
  duracion_min    NUMBER(5),
  estado          VARCHAR2(50) DEFAULT 'PENDIENTE',
  id_estado_viaje NUMBER DEFAULT 1,
  fecha_inicio    TIMESTAMP,
  fecha_fin       TIMESTAMP,
  latitud_inicio  NUMBER(10, 8),
  longitud_inicio NUMBER(11, 8),
  latitud_fin     NUMBER(10, 8),
  longitud_fin    NUMBER(11, 8),
  calificacion    NUMBER(2, 1),
  comentario      VARCHAR2(500),
  created_at      TIMESTAMP DEFAULT SYSTIMESTAMP,
  updated_at      TIMESTAMP DEFAULT SYSTIMESTAMP,
  CONSTRAINT fk_viajes_conductor FOREIGN KEY (id_conductor) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_viajes_pasajero FOREIGN KEY (id_pasajero) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_viajes_vehiculo FOREIGN KEY (id_vehiculo) REFERENCES VEHICULOS(id_vehiculo),
  CONSTRAINT fk_viajes_estado FOREIGN KEY (id_estado_viaje) REFERENCES ESTADOS_VIAJE(id_estado),
  CONSTRAINT fk_viajes_ciudad_origen FOREIGN KEY (id_ciudad_origen) REFERENCES CIUDADES(id_ciudad),
  CONSTRAINT fk_viajes_ciudad_destino FOREIGN KEY (id_ciudad_destino) REFERENCES CIUDADES(id_ciudad)
);

-- TABLA: RESERVAS
CREATE TABLE RESERVAS (
  id_reserva      NUMBER PRIMARY KEY,
  id_viaje        NUMBER NOT NULL,
  id_pasajero     NUMBER NOT NULL,
  cantidad_pasajeros NUMBER(2) DEFAULT 1,
  estado          VARCHAR2(50) DEFAULT 'RESERVADA',
  id_estado_reserva NUMBER DEFAULT 1,
  fecha_reserva   TIMESTAMP DEFAULT SYSTIMESTAMP,
  fecha_cancelacion TIMESTAMP,
  razon_cancelacion VARCHAR2(500),
  created_at      TIMESTAMP DEFAULT SYSTIMESTAMP,
  CONSTRAINT fk_reservas_viaje FOREIGN KEY (id_viaje) REFERENCES VIAJES(id_viaje),
  CONSTRAINT fk_reservas_pasajero FOREIGN KEY (id_pasajero) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_reservas_estado FOREIGN KEY (id_estado_reserva) REFERENCES ESTADOS_RESERVA(id_estado)
);

-- TABLA: PAGOS
CREATE TABLE PAGOS (
  id_pago         NUMBER PRIMARY KEY,
  id_viaje        NUMBER NOT NULL,
  id_usuario      NUMBER NOT NULL,
  id_metodo_pago  NUMBER NOT NULL,
  monto           NUMBER(10, 2) NOT NULL,
  estado          VARCHAR2(50) DEFAULT 'PENDIENTE',
  id_estado_pago  NUMBER DEFAULT 1,
  referencia_transaccion VARCHAR2(100),
  fecha_pago      TIMESTAMP,
  created_at      TIMESTAMP DEFAULT SYSTIMESTAMP,
  CONSTRAINT fk_pagos_viaje FOREIGN KEY (id_viaje) REFERENCES VIAJES(id_viaje),
  CONSTRAINT fk_pagos_usuario FOREIGN KEY (id_usuario) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_pagos_metodo FOREIGN KEY (id_metodo_pago) REFERENCES METODOS_PAGO(id_metodo),
  CONSTRAINT fk_pagos_estado FOREIGN KEY (id_estado_pago) REFERENCES ESTADOS_PAGO(id_estado)
);

-- TABLA: CALIFICACIONES
CREATE TABLE CALIFICACIONES (
  id_calificacion NUMBER PRIMARY KEY,
  id_viaje        NUMBER NOT NULL,
  id_calificador  NUMBER NOT NULL,
  id_calificado   NUMBER NOT NULL,
  calificacion    NUMBER(2, 1) NOT NULL,
  comentario      VARCHAR2(500),
  tipo_calificacion VARCHAR2(20), -- 'CONDUCTOR' o 'PASAJERO'
  created_at      TIMESTAMP DEFAULT SYSTIMESTAMP,
  CONSTRAINT fk_calif_viaje FOREIGN KEY (id_viaje) REFERENCES VIAJES(id_viaje),
  CONSTRAINT fk_calif_calificador FOREIGN KEY (id_calificador) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_calif_calificado FOREIGN KEY (id_calificado) REFERENCES USUARIOS(id_usuario)
);

COMMIT;

-- ============================================================================
-- 5️⃣ INSERTAR DATOS DE PRUEBA
-- ============================================================================

-- ✅ USUARIO 1: PASAJERO DE PRUEBA
INSERT INTO USUARIOS (
  id_usuario,
  nombre,
  correo,
  contrasena,
  telefono,
  id_rol,
  activo,
  verificado
)
VALUES (
  seq_usuarios.NEXTVAL,
  'Juan Pérez',
  'juan@example.com',
  -- Contraseña: "password123" (bcrypt hasheada - usar la tuya)
  '$2a$10$j5tDEYs8LW8Ul8LXlL7W.eQF5hqVgkHnKv/BnLTdXBhLzX5.oL2Tm',
  '3105551234',
  1, -- PASAJERO
  1,
  1
);

-- ✅ USUARIO 2: CONDUCTOR DE PRUEBA
INSERT INTO USUARIOS (
  id_usuario,
  nombre,
  correo,
  contrasena,
  telefono,
  id_rol,
  activo,
  verificado
)
VALUES (
  seq_usuarios.NEXTVAL,
  'Carlos López',
  'carlos@example.com',
  -- Contraseña: "password123"
  '$2a$10$j5tDEYs8LW8Ul8LXlL7W.eQF5hqVgkHnKv/BnLTdXBhLzX5.oL2Tm',
  '3105556789',
  2, -- CONDUCTOR
  1,
  1
);

-- ✅ USUARIO 3: ADMIN DE PRUEBA
INSERT INTO USUARIOS (
  id_usuario,
  nombre,
  correo,
  contrasena,
  telefono,
  id_rol,
  activo,
  verificado
)
VALUES (
  seq_usuarios.NEXTVAL,
  'Admin Sistema',
  'admin@example.com',
  -- Contraseña: "password123"
  '$2a$10$j5tDEYs8LW8Ul8LXlL7W.eQF5hqVgkHnKv/BnLTdXBhLzX5.oL2Tm',
  '3105559999',
  3, -- ADMIN
  1,
  1
);

COMMIT;

-- ✅ VEHÍCULO PARA CONDUCTOR
INSERT INTO VEHICULOS (
  id_vehiculo,
  id_conductor,
  placa,
  marca,
  id_marca,
  modelo,
  anio,
  color,
  capacidad,
  activo
)
VALUES (
  seq_vehiculos.NEXTVAL,
  2, -- id del conductor "Carlos López"
  'ABC123',
  'Toyota',
  1,
  'Corolla',
  2022,
  'Blanco',
  4,
  1
);

COMMIT;

-- ============================================================================
-- 6️⃣ CREAR ÍNDICES (Para optimizar búsquedas)
-- ============================================================================

CREATE INDEX idx_usuarios_correo ON USUARIOS(LOWER(correo));
CREATE INDEX idx_usuarios_rol ON USUARIOS(id_rol);
CREATE INDEX idx_viajes_conductor ON VIAJES(id_conductor);
CREATE INDEX idx_viajes_pasajero ON VIAJES(id_pasajero);
CREATE INDEX idx_viajes_estado ON VIAJES(id_estado_viaje);
CREATE INDEX idx_vehiculos_conductor ON VEHICULOS(id_conductor);
CREATE INDEX idx_reservas_viaje ON RESERVAS(id_viaje);
CREATE INDEX idx_reservas_pasajero ON RESERVAS(id_pasajero);
CREATE INDEX idx_pagos_viaje ON PAGOS(id_viaje);

COMMIT;

-- ============================================================================
-- 7️⃣ VERIFICACIÓN: Consultas para validar la instalación
-- ============================================================================

-- Ver todas las tablas creadas
-- SELECT table_name FROM user_tables ORDER BY table_name;

-- Ver usuarios creados
-- SELECT id_usuario, nombre, correo, id_rol FROM USUARIOS;

-- Ver roles disponibles
-- SELECT * FROM TIPOS_ROLES;

-- Ver ciudades
-- SELECT * FROM CIUDADES;

-- Ver vehículos
-- SELECT v.*, u.nombre as conductor_nombre
-- FROM VEHICULOS v
-- JOIN USUARIOS u ON v.id_conductor = u.id_usuario;

-- ============================================================================
-- ✅ SCRIPT COMPLETADO
-- ============================================================================

-- Si llegaste aquí sin errores, ¡todo está configurado! 🎉

-- PRÓXIMOS PASOS EN TU APLICACIÓN NEXT.JS:
-- 1. En .env.local, asegúrate de tener:
--    DB_USER=C##PPI
--    DB_PASSWORD=tu_password
--    DB_CONNECTION_STRING=localhost:1521/xe

-- 2. Prueba login con:
--    Email: juan@example.com
--    Contraseña: password123

-- 3. O crea contraseñas hasheadas con bcrypt si prefieres otras

COMMIT;
