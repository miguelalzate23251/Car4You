-- ================================================
-- SCRIPT DE DATOS INICIALES
-- Car4You - Base de Datos
-- Inserta valores predeterminados en tablas de catálogo
-- ================================================

-- ========== TIPOS_ROLES ==========
INSERT INTO TIPOS_ROLES (id_tipo_rol, nombre, descripcion, activo) VALUES
(1, 'Pasajero', 'Usuario que busca transporte', 1);

INSERT INTO TIPOS_ROLES (id_tipo_rol, nombre, descripcion, activo) VALUES
(2, 'Conductor', 'Usuario que ofrece transporte', 1);

INSERT INTO TIPOS_ROLES (id_tipo_rol, nombre, descripcion, activo) VALUES
(3, 'Administrador', 'Usuario administrador del sistema', 1);

-- ========== ESTADOS_VIAJE ==========
INSERT INTO ESTADOS_VIAJE (id_estado_viaje, nombre, descripcion) VALUES
(1, 'Programado', 'Viaje agendado pero no ha iniciado');

INSERT INTO ESTADOS_VIAJE (id_estado_viaje, nombre, descripcion) VALUES
(2, 'En Curso', 'Viaje en ejecución');

INSERT INTO ESTADOS_VIAJE (id_estado_viaje, nombre, descripcion) VALUES
(3, 'Completado', 'Viaje finalizado exitosamente');

INSERT INTO ESTADOS_VIAJE (id_estado_viaje, nombre, descripcion) VALUES
(4, 'Cancelado', 'Viaje cancelado');

-- ========== ESTADOS_RESERVA ==========
INSERT INTO ESTADOS_RESERVA (id_estado_reserva, nombre, descripcion) VALUES
(1, 'Pendiente', 'Reserva en espera de confirmación');

INSERT INTO ESTADOS_RESERVA (id_estado_reserva, nombre, descripcion) VALUES
(2, 'Confirmada', 'Reserva confirmada por el conductor');

INSERT INTO ESTADOS_RESERVA (id_estado_reserva, nombre, descripcion) VALUES
(3, 'Rechazada', 'Reserva rechazada por el conductor');

INSERT INTO ESTADOS_RESERVA (id_estado_reserva, nombre, descripcion) VALUES
(4, 'Cancelada', 'Reserva cancelada por el usuario');

INSERT INTO ESTADOS_RESERVA (id_estado_reserva, nombre, descripcion) VALUES
(5, 'Completada', 'Viaje completado exitosamente');

-- ========== ESTADOS_PAGO ==========
INSERT INTO ESTADOS_PAGO (id_estado_pago, nombre, descripcion) VALUES
(1, 'Pendiente', 'Pago en espera');

INSERT INTO ESTADOS_PAGO (id_estado_pago, nombre, descripcion) VALUES
(2, 'Completado', 'Pago procesado exitosamente');

INSERT INTO ESTADOS_PAGO (id_estado_pago, nombre, descripcion) VALUES
(3, 'Fallido', 'Pago rechazado o falló');

INSERT INTO ESTADOS_PAGO (id_estado_pago, nombre, descripcion) VALUES
(4, 'Reembolsado', 'Pago devuelto al usuario');

-- ========== METODOS_PAGO ==========
INSERT INTO METODOS_PAGO (id_metodo_pago, nombre, descripcion, activo) VALUES
(1, 'Tarjeta de Crédito', 'Pago con tarjeta de crédito', 1);

INSERT INTO METODOS_PAGO (id_metodo_pago, nombre, descripcion, activo) VALUES
(2, 'Tarjeta de Débito', 'Pago con tarjeta de débito', 1);

INSERT INTO METODOS_PAGO (id_metodo_pago, nombre, descripcion, activo) VALUES
(3, 'Billetera Digital', 'Pago con billetera digital (Apple Pay, Google Pay)', 1);

INSERT INTO METODOS_PAGO (id_metodo_pago, nombre, descripcion, activo) VALUES
(4, 'Transferencia Bancaria', 'Pago por transferencia bancaria', 1);

INSERT INTO METODOS_PAGO (id_metodo_pago, nombre, descripcion, activo) VALUES
(5, 'Efectivo', 'Pago en efectivo al conductor', 1);

-- ========== MARCAS_VEHICULOS ==========
INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(1, 'Toyota', 'Japón');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(2, 'Honda', 'Japón');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(3, 'Chevrolet', 'Estados Unidos');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(4, 'Ford', 'Estados Unidos');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(5, 'Hyundai', 'Corea del Sur');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(6, 'Kia', 'Corea del Sur');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(7, 'Renault', 'Francia');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(8, 'Volkswagen', 'Alemania');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(9, 'BMW', 'Alemania');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(10, 'Mercedes-Benz', 'Alemania');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(11, 'Nissan', 'Japón');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(12, 'Mazda', 'Japón');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(13, 'Suzuki', 'Japón');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(14, 'Fiat', 'Italia');

INSERT INTO MARCAS_VEHICULOS (id_marca, nombre, pais_origen) VALUES
(15, 'Peugeot', 'Francia');

-- ========== CIUDADES ==========
-- Principales ciudades de Colombia
INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(1, 'Medellín', 'Antioquia', 'Colombia', '050000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(2, 'Bogotá', 'Cundinamarca', 'Colombia', '110000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(3, 'Cali', 'Valle del Cauca', 'Colombia', '760000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(4, 'Barranquilla', 'Atlántico', 'Colombia', '080000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(5, 'Cartagena', 'Bolívar', 'Colombia', '130000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(6, 'Bucaramanga', 'Santander', 'Colombia', '680000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(7, 'Santa Marta', 'Magdalena', 'Colombia', '470000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(8, 'Pereira', 'Risaralda', 'Colombia', '660000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(9, 'Manizales', 'Caldas', 'Colombia', '170000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(10, 'Armenia', 'Quindío', 'Colombia', '630000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(11, 'Ibagué', 'Tolima', 'Colombia', '730000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(12, 'Cúcuta', 'Norte de Santander', 'Colombia', '540000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(13, 'Valledupar', 'Cesar', 'Colombia', '200000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(14, 'Montería', 'Córdoba', 'Colombia', '230000', 1);

INSERT INTO CIUDADES (id_ciudad, nombre, departamento, pais, codigo_postal, activa) VALUES
(15, 'Villavicencio', 'Meta', 'Colombia', '500000', 1);

-- Confirmación
COMMIT;
SELECT 'Datos iniciales insertados exitosamente' AS STATUS FROM DUAL;

-- ========== VERIFICACION DE DATOS INSERTADOS ==========
-- Descomenta las siguientes consultas para verificar los datos

-- SELECT 'Tipos de Roles:' AS SECCION FROM DUAL;
-- SELECT * FROM TIPOS_ROLES;

-- SELECT 'Estados de Viajes:' AS SECCION FROM DUAL;
-- SELECT * FROM ESTADOS_VIAJE;

-- SELECT 'Estados de Reservas:' AS SECCION FROM DUAL;
-- SELECT * FROM ESTADOS_RESERVA;

-- SELECT 'Estados de Pagos:' AS SECCION FROM DUAL;
-- SELECT * FROM ESTADOS_PAGO;

-- SELECT 'Métodos de Pago:' AS SECCION FROM DUAL;
-- SELECT * FROM METODOS_PAGO;

-- SELECT 'Marcas de Vehículos:' AS SECCION FROM DUAL;
-- SELECT * FROM MARCAS_VEHICULOS;

-- SELECT 'Ciudades:' AS SECCION FROM DUAL;
-- SELECT * FROM CIUDADES;
