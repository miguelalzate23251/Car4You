-- ================================================
-- SCRIPT DE CREACION DE TABLAS
-- Car4You - Base de Datos
-- ================================================

-- ========== TABLAS DE CATALOGO ==========

-- Tabla: TIPOS_ROLES
CREATE TABLE TIPOS_ROLES (
  id_tipo_rol NUMBER PRIMARY KEY,
  nombre VARCHAR2(50) NOT NULL UNIQUE,
  descripcion VARCHAR2(255),
  activo NUMBER(1) DEFAULT 1,
  CONSTRAINT fk_tipos_roles_pk CHECK (id_tipo_rol > 0)
);

-- Tabla: ESTADOS_VIAJE
CREATE TABLE ESTADOS_VIAJE (
  id_estado_viaje NUMBER PRIMARY KEY,
  nombre VARCHAR2(50) NOT NULL UNIQUE,
  descripcion VARCHAR2(255),
  CONSTRAINT fk_estados_viaje_pk CHECK (id_estado_viaje > 0)
);

-- Tabla: ESTADOS_RESERVA
CREATE TABLE ESTADOS_RESERVA (
  id_estado_reserva NUMBER PRIMARY KEY,
  nombre VARCHAR2(50) NOT NULL UNIQUE,
  descripcion VARCHAR2(255),
  CONSTRAINT fk_estados_reserva_pk CHECK (id_estado_reserva > 0)
);

-- Tabla: ESTADOS_PAGO
CREATE TABLE ESTADOS_PAGO (
  id_estado_pago NUMBER PRIMARY KEY,
  nombre VARCHAR2(50) NOT NULL UNIQUE,
  descripcion VARCHAR2(255),
  CONSTRAINT fk_estados_pago_pk CHECK (id_estado_pago > 0)
);

-- Tabla: METODOS_PAGO
CREATE TABLE METODOS_PAGO (
  id_metodo_pago NUMBER PRIMARY KEY,
  nombre VARCHAR2(50) NOT NULL UNIQUE,
  descripcion VARCHAR2(255),
  activo NUMBER(1) DEFAULT 1,
  CONSTRAINT fk_metodos_pago_pk CHECK (id_metodo_pago > 0)
);

-- Tabla: MARCAS_VEHICULOS
CREATE TABLE MARCAS_VEHICULOS (
  id_marca NUMBER PRIMARY KEY,
  nombre VARCHAR2(100) NOT NULL UNIQUE,
  pais_origen VARCHAR2(100),
  CONSTRAINT fk_marcas_vehiculos_pk CHECK (id_marca > 0)
);

-- Tabla: CIUDADES
CREATE TABLE CIUDADES (
  id_ciudad NUMBER PRIMARY KEY,
  nombre VARCHAR2(100) NOT NULL,
  departamento VARCHAR2(100),
  pais VARCHAR2(100) DEFAULT 'Colombia',
  codigo_postal VARCHAR2(10),
  activa NUMBER(1) DEFAULT 1,
  CONSTRAINT fk_ciudades_pk CHECK (id_ciudad > 0)
);

-- ========== TABLAS PRINCIPALES ==========

-- Tabla: USUARIOS
CREATE TABLE USUARIOS (
  id_usuario NUMBER PRIMARY KEY,
  nombre VARCHAR2(100) NOT NULL,
  apellido VARCHAR2(100) NOT NULL,
  correo VARCHAR2(100) NOT NULL UNIQUE,
  numero_documento VARCHAR2(20) NOT NULL UNIQUE,
  telefono VARCHAR2(20),
  fecha_nacimiento DATE,
  genero CHAR(1),
  fotografia BLOB,
  contrasena VARCHAR2(255) NOT NULL,
  id_tipo_rol NUMBER NOT NULL,
  activo NUMBER(1) DEFAULT 1,
  verificado NUMBER(1) DEFAULT 0,
  fecha_registro DATE DEFAULT SYSDATE,
  fecha_actualizacion DATE DEFAULT SYSDATE,
  calificacion_promedio NUMBER(3,2) DEFAULT 0,
  total_viajes NUMBER DEFAULT 0,
  CONSTRAINT fk_usuarios_tipo_rol FOREIGN KEY (id_tipo_rol) REFERENCES TIPOS_ROLES(id_tipo_rol),
  CONSTRAINT fk_usuarios_pk CHECK (id_usuario > 0)
);

-- Tabla: DOCUMENTOS_USUARIO
CREATE TABLE DOCUMENTOS_USUARIO (
  id_documento NUMBER PRIMARY KEY,
  id_usuario NUMBER NOT NULL,
  tipo_documento VARCHAR2(50),
  numero_documento VARCHAR2(50),
  archivo BLOB,
  fecha_expiracion DATE,
  verificado NUMBER(1) DEFAULT 0,
  fecha_carga DATE DEFAULT SYSDATE,
  CONSTRAINT fk_documentos_usuario FOREIGN KEY (id_usuario) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_documentos_pk CHECK (id_documento > 0)
);

-- Tabla: VEHICULOS
CREATE TABLE VEHICULOS (
  id_vehiculo NUMBER PRIMARY KEY,
  id_usuario NUMBER NOT NULL,
  id_marca NUMBER NOT NULL,
  modelo VARCHAR2(100) NOT NULL,
  anio NUMBER(4),
  placa VARCHAR2(20) NOT NULL UNIQUE,
  color VARCHAR2(50),
  capacidad_pasajeros NUMBER(2),
  numero_serie VARCHAR2(100),
  documento_propiedad BLOB,
  soat BLOB,
  revision_tecnica BLOB,
  seguro BLOB,
  verificado NUMBER(1) DEFAULT 0,
  foto_principal BLOB,
  activo NUMBER(1) DEFAULT 1,
  fecha_registro DATE DEFAULT SYSDATE,
  fecha_actualizacion DATE DEFAULT SYSDATE,
  CONSTRAINT fk_vehiculos_usuario FOREIGN KEY (id_usuario) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_vehiculos_marca FOREIGN KEY (id_marca) REFERENCES MARCAS_VEHICULOS(id_marca),
  CONSTRAINT fk_vehiculos_pk CHECK (id_vehiculo > 0)
);

-- Tabla: VIAJES
CREATE TABLE VIAJES (
  id_viaje NUMBER PRIMARY KEY,
  id_conductor NUMBER NOT NULL,
  id_vehiculo NUMBER NOT NULL,
  id_ciudad_origen NUMBER NOT NULL,
  id_ciudad_destino NUMBER NOT NULL,
  id_estado_viaje NUMBER NOT NULL,
  lugar_origen VARCHAR2(255) NOT NULL,
  lugar_destino VARCHAR2(255) NOT NULL,
  lat_origen NUMBER(10,7),
  lng_origen NUMBER(10,7),
  lat_destino NUMBER(10,7),
  lng_destino NUMBER(10,7),
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE,
  hora_salida VARCHAR2(5),
  distancia_estimada NUMBER(10,2),
  duracion_estimada VARCHAR2(5),
  precio NUMBER(10,2) NOT NULL,
  cupos_disponibles NUMBER(2) DEFAULT 4,
  cupos_ocupados NUMBER(2) DEFAULT 0,
  descripcion CLOB,
  pasajeros_confirmados NUMBER DEFAULT 0,
  activo NUMBER(1) DEFAULT 1,
  fecha_creacion DATE DEFAULT SYSDATE,
  fecha_actualizacion DATE DEFAULT SYSDATE,
  CONSTRAINT fk_viajes_conductor FOREIGN KEY (id_conductor) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_viajes_vehiculo FOREIGN KEY (id_vehiculo) REFERENCES VEHICULOS(id_vehiculo),
  CONSTRAINT fk_viajes_ciudad_origen FOREIGN KEY (id_ciudad_origen) REFERENCES CIUDADES(id_ciudad),
  CONSTRAINT fk_viajes_ciudad_destino FOREIGN KEY (id_ciudad_destino) REFERENCES CIUDADES(id_ciudad),
  CONSTRAINT fk_viajes_estado FOREIGN KEY (id_estado_viaje) REFERENCES ESTADOS_VIAJE(id_estado_viaje),
  CONSTRAINT fk_viajes_pk CHECK (id_viaje > 0)
);

-- Tabla: RESERVAS
CREATE TABLE RESERVAS (
  id_reserva NUMBER PRIMARY KEY,
  id_pasajero NUMBER NOT NULL,
  id_viaje NUMBER NOT NULL,
  id_estado_reserva NUMBER NOT NULL,
  cantidad_cupos NUMBER(2) DEFAULT 1,
  precio_total NUMBER(10,2),
  observaciones CLOB,
  fecha_reserva DATE DEFAULT SYSDATE,
  fecha_actualizacion DATE DEFAULT SYSDATE,
  CONSTRAINT fk_reservas_pasajero FOREIGN KEY (id_pasajero) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_reservas_viaje FOREIGN KEY (id_viaje) REFERENCES VIAJES(id_viaje),
  CONSTRAINT fk_reservas_estado FOREIGN KEY (id_estado_reserva) REFERENCES ESTADOS_RESERVA(id_estado_reserva),
  CONSTRAINT fk_reservas_pk CHECK (id_reserva > 0)
);

-- Tabla: PAGOS
CREATE TABLE PAGOS (
  id_pago NUMBER PRIMARY KEY,
  id_usuario NUMBER NOT NULL,
  id_reserva NUMBER NOT NULL,
  id_metodo_pago NUMBER NOT NULL,
  id_estado_pago NUMBER NOT NULL,
  monto NUMBER(10,2) NOT NULL,
  referencia_transaccion VARCHAR2(100),
  detalles CLOB,
  fecha_pago DATE DEFAULT SYSDATE,
  fecha_actualizacion DATE DEFAULT SYSDATE,
  CONSTRAINT fk_pagos_usuario FOREIGN KEY (id_usuario) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_pagos_reserva FOREIGN KEY (id_reserva) REFERENCES RESERVAS(id_reserva),
  CONSTRAINT fk_pagos_metodo FOREIGN KEY (id_metodo_pago) REFERENCES METODOS_PAGO(id_metodo_pago),
  CONSTRAINT fk_pagos_estado FOREIGN KEY (id_estado_pago) REFERENCES ESTADOS_PAGO(id_estado_pago),
  CONSTRAINT fk_pagos_pk CHECK (id_pago > 0)
);

-- Tabla: CALIFICACIONES
CREATE TABLE CALIFICACIONES (
  id_calificacion NUMBER PRIMARY KEY,
  id_usuario_origen NUMBER NOT NULL,
  id_usuario_destino NUMBER NOT NULL,
  id_viaje NUMBER NOT NULL,
  puntuacion NUMBER(2,1) NOT NULL,
  comentario CLOB,
  tipo_calificacion VARCHAR2(20),
  fecha_calificacion DATE DEFAULT SYSDATE,
  CONSTRAINT fk_calificaciones_usuario_origen FOREIGN KEY (id_usuario_origen) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_calificaciones_usuario_destino FOREIGN KEY (id_usuario_destino) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_calificaciones_viaje FOREIGN KEY (id_viaje) REFERENCES VIAJES(id_viaje),
  CONSTRAINT fk_calificaciones_pk CHECK (id_calificacion > 0),
  CONSTRAINT chk_puntuacion CHECK (puntuacion >= 1 AND puntuacion <= 5)
);

-- Tabla: SOLICITUDES_CAMBIO_ROL
CREATE TABLE SOLICITUDES_CAMBIO_ROL (
  id_solicitud NUMBER PRIMARY KEY,
  id_usuario NUMBER NOT NULL,
  rol_actual NUMBER NOT NULL,
  rol_solicitado NUMBER NOT NULL,
  estado VARCHAR2(50) DEFAULT 'Pendiente',
  motivo CLOB,
  fecha_solicitud DATE DEFAULT SYSDATE,
  fecha_revision DATE,
  comentarios_admin CLOB,
  CONSTRAINT fk_solicitudes_usuario FOREIGN KEY (id_usuario) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_solicitudes_pk CHECK (id_solicitud > 0)
);

-- ========== TABLAS DE AUDITORIA ==========

-- Tabla: AUDITORIA_USUARIOS
CREATE TABLE AUDITORIA_USUARIOS (
  id_auditoria NUMBER PRIMARY KEY,
  id_usuario NUMBER NOT NULL,
  accion VARCHAR2(50),
  detalles CLOB,
  ip_address VARCHAR2(45),
  fecha_accion DATE DEFAULT SYSDATE,
  CONSTRAINT fk_auditoria_usuarios FOREIGN KEY (id_usuario) REFERENCES USUARIOS(id_usuario),
  CONSTRAINT fk_auditoria_usuarios_pk CHECK (id_auditoria > 0)
);

-- Tabla: AUDITORIA_SOLICITUDES_ROL
CREATE TABLE AUDITORIA_SOLICITUDES_ROL (
  id_auditoria NUMBER PRIMARY KEY,
  id_solicitud NUMBER NOT NULL,
  accion VARCHAR2(50),
  detalles CLOB,
  usuario_admin VARCHAR2(100),
  fecha_accion DATE DEFAULT SYSDATE,
  CONSTRAINT fk_auditoria_solicitudes FOREIGN KEY (id_solicitud) REFERENCES SOLICITUDES_CAMBIO_ROL(id_solicitud),
  CONSTRAINT fk_auditoria_solicitudes_pk CHECK (id_auditoria > 0)
);

-- Confirmación
COMMIT;
SELECT 'Tablas creadas exitosamente' AS STATUS FROM DUAL;
