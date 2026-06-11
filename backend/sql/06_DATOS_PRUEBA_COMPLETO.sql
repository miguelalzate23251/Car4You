-- ================================================
-- ✅ SCRIPT CANÓNICO DE DATOS DE PRUEBA
-- ------------------------------------------------
-- Requisito previo: ejecutar 05_DATOS_INICIALES.sql (catálogos) antes que este.
-- Usa la columna `id_tipo_rol`, acorde al esquema de 02_CREAR_TABLAS.sql.
-- (No usar 06_DATOS_PRUEBA_ESTRUCTURA_ACTUAL.sql — obsoleto.)
-- ================================================
-- SCRIPT DE DATOS DE PRUEBA COMPLETO
-- Car4You - Base de Datos
-- Inserta datos realistas en TODAS las tablas para testing
-- ================================================

-- ========== USUARIOS - PASAJEROS ==========

INSERT INTO USUARIOS (id_usuario, nombre, apellido, correo, numero_documento, telefono,
                     fecha_nacimiento, genero, contrasena, id_tipo_rol, activo, verificado,
                     calificacion_promedio, total_viajes)
VALUES (1, 'Juan', 'Pérez', 'juan@email.com', '1001234567', '3001234567',
        TO_DATE('1990-05-15', 'YYYY-MM-DD'), 'M', 'password123', 1, 1, 1, 4.8, 12);

INSERT INTO USUARIOS (id_usuario, nombre, apellido, correo, numero_documento, telefono,
                     fecha_nacimiento, genero, contrasena, id_tipo_rol, activo, verificado,
                     calificacion_promedio, total_viajes)
VALUES (2, 'María', 'García', 'maria@email.com', '1001234568', '3001234568',
        TO_DATE('1992-08-22', 'YYYY-MM-DD'), 'F', 'password123', 1, 1, 1, 4.9, 8);

INSERT INTO USUARIOS (id_usuario, nombre, apellido, correo, numero_documento, telefono,
                     fecha_nacimiento, genero, contrasena, id_tipo_rol, activo, verificado,
                     calificacion_promedio, total_viajes)
VALUES (3, 'Laura', 'Martínez', 'laura@email.com', '1001234569', '3001234569',
        TO_DATE('1988-03-10', 'YYYY-MM-DD'), 'F', 'password123', 1, 1, 1, 4.7, 15);

-- ========== USUARIOS - CONDUCTORES ==========

INSERT INTO USUARIOS (id_usuario, nombre, apellido, correo, numero_documento, telefono,
                     fecha_nacimiento, genero, contrasena, id_tipo_rol, activo, verificado,
                     calificacion_promedio, total_viajes)
VALUES (4, 'Carlos', 'López', 'carlos@email.com', '1001234570', '3001234570',
        TO_DATE('1985-11-20', 'YYYY-MM-DD'), 'M', 'password123', 2, 1, 1, 4.9, 47);

INSERT INTO USUARIOS (id_usuario, nombre, apellido, correo, numero_documento, telefono,
                     fecha_nacimiento, genero, contrasena, id_tipo_rol, activo, verificado,
                     calificacion_promedio, total_viajes)
VALUES (5, 'Roberto', 'Sánchez', 'roberto@email.com', '1001234571', '3001234571',
        TO_DATE('1987-06-12', 'YYYY-MM-DD'), 'M', 'password123', 2, 1, 1, 4.6, 32);

INSERT INTO USUARIOS (id_usuario, nombre, apellido, correo, numero_documento, telefono,
                     fecha_nacimiento, genero, contrasena, id_tipo_rol, activo, verificado,
                     calificacion_promedio, total_viajes)
VALUES (6, 'Andrea', 'Ruiz', 'andrea@email.com', '1001234572', '3001234572',
        TO_DATE('1991-09-05', 'YYYY-MM-DD'), 'F', 'password123', 2, 1, 1, 4.8, 28);

-- ========== USUARIOS - ADMINISTRADOR ==========

INSERT INTO USUARIOS (id_usuario, nombre, apellido, correo, numero_documento, telefono,
                     fecha_nacimiento, genero, contrasena, id_tipo_rol, activo, verificado,
                     calificacion_promedio, total_viajes)
VALUES (7, 'Admin', 'Sistema', 'admin@email.com', '1001234573', '3001234573',
        TO_DATE('1980-01-01', 'YYYY-MM-DD'), 'M', 'admin123', 3, 1, 1, 5.0, 0);

-- ========== DOCUMENTOS_USUARIO ==========

INSERT INTO DOCUMENTOS_USUARIO (id_documento, id_usuario, tipo_documento, numero_documento,
                                fecha_expiracion, verificado)
VALUES (1, 1, 'Cédula', '1001234567', TO_DATE('2028-05-15', 'YYYY-MM-DD'), 1);

INSERT INTO DOCUMENTOS_USUARIO (id_documento, id_usuario, tipo_documento, numero_documento,
                                fecha_expiracion, verificado)
VALUES (2, 2, 'Cédula', '1001234568', TO_DATE('2027-08-22', 'YYYY-MM-DD'), 1);

INSERT INTO DOCUMENTOS_USUARIO (id_documento, id_usuario, tipo_documento, numero_documento,
                                fecha_expiracion, verificado)
VALUES (3, 3, 'Cédula', '1001234569', TO_DATE('2029-03-10', 'YYYY-MM-DD'), 1);

INSERT INTO DOCUMENTOS_USUARIO (id_documento, id_usuario, tipo_documento, numero_documento,
                                fecha_expiracion, verificado)
VALUES (4, 4, 'Licencia de Conducción', '1001234570LIC', TO_DATE('2026-11-20', 'YYYY-MM-DD'), 1);

INSERT INTO DOCUMENTOS_USUARIO (id_documento, id_usuario, tipo_documento, numero_documento,
                                fecha_expiracion, verificado)
VALUES (5, 5, 'Licencia de Conducción', '1001234571LIC', TO_DATE('2025-06-12', 'YYYY-MM-DD'), 1);

INSERT INTO DOCUMENTOS_USUARIO (id_documento, id_usuario, tipo_documento, numero_documento,
                                fecha_expiracion, verificado)
VALUES (6, 6, 'Licencia de Conducción', '1001234572LIC', TO_DATE('2026-09-05', 'YYYY-MM-DD'), 1);

-- ========== VEHICULOS ==========

INSERT INTO VEHICULOS (id_vehiculo, id_usuario, id_marca, modelo, anio, placa, color,
                       capacidad_pasajeros, numero_serie, verificado, activo)
VALUES (1, 4, 2, 'Civic', 2022, 'MDE123', 'Plata', 5, 'JHGCV56834JH123456', 1, 1);

INSERT INTO VEHICULOS (id_vehiculo, id_usuario, id_marca, modelo, anio, placa, color,
                       capacidad_pasajeros, numero_serie, verificado, activo)
VALUES (2, 5, 1, 'Corolla', 2021, 'MDE124', 'Negro', 5, 'WVWZZZ3CZ9E123456', 1, 1);

INSERT INTO VEHICULOS (id_vehiculo, id_usuario, id_marca, modelo, anio, placa, color,
                       capacidad_pasajeros, numero_serie, verificado, activo)
VALUES (3, 6, 5, 'Hyundai i10', 2023, 'MDE125', 'Blanco', 5, 'KMHEC4A46DU123456', 1, 1);

-- ========== VIAJES ==========

INSERT INTO VIAJES (id_viaje, id_conductor, id_vehiculo, id_ciudad_origen, id_ciudad_destino,
                   id_estado_viaje, lugar_origen, lugar_destino, fecha_inicio, hora_salida,
                   distancia_estimada, duracion_estimada, precio, cupos_disponibles,
                   cupos_ocupados, pasajeros_confirmados, activo)
VALUES (1, 4, 1, 1, 2, 1, 'Centro Medellín - Centro Comercial',
        'Centro Bogotá - Avenida Séptima', TO_DATE('2026-06-10 08:00:00', 'YYYY-MM-DD HH24:MI:SS'),
        '08:00', 430, '8h', 85000, 3, 1, 1, 1);

INSERT INTO VIAJES (id_viaje, id_conductor, id_vehiculo, id_ciudad_origen, id_ciudad_destino,
                   id_estado_viaje, lugar_origen, lugar_destino, fecha_inicio, hora_salida,
                   distancia_estimada, duracion_estimada, precio, cupos_disponibles,
                   cupos_ocupados, pasajeros_confirmados, activo)
VALUES (2, 5, 2, 1, 3, 1, 'Sabaneta - Terminal',
        'Cali - Centro Comercial Premium', TO_DATE('2026-06-10 10:30:00', 'YYYY-MM-DD HH24:MI:SS'),
        '10:30', 520, '9h', 95000, 2, 2, 2, 1);

INSERT INTO VIAJES (id_viaje, id_conductor, id_vehiculo, id_ciudad_origen, id_ciudad_destino,
                   id_estado_viaje, lugar_origen, lugar_destino, fecha_inicio, hora_salida,
                   distancia_estimada, duracion_estimada, precio, cupos_disponibles,
                   cupos_ocupados, pasajeros_confirmados, activo)
VALUES (3, 6, 3, 2, 1, 1, 'Centro Bogotá - Plaza Mayor',
        'Medellín - Centro', TO_DATE('2026-06-11 14:00:00', 'YYYY-MM-DD HH24:MI:SS'),
        '14:00', 430, '8h', 85000, 4, 0, 0, 1);

INSERT INTO VIAJES (id_viaje, id_conductor, id_vehiculo, id_ciudad_origen, id_ciudad_destino,
                   id_estado_viaje, lugar_origen, lugar_destino, fecha_inicio, hora_salida,
                   distancia_estimada, duracion_estimada, precio, cupos_disponibles,
                   cupos_ocupados, pasajeros_confirmados, activo)
VALUES (4, 4, 1, 3, 2, 1, 'Cali - Centro',
        'Bogotá - Centro', TO_DATE('2026-06-12 16:00:00', 'YYYY-MM-DD HH24:MI:SS'),
        '16:00', 475, '8.5h', 90000, 3, 1, 1, 1);

-- ========== RESERVAS ==========

INSERT INTO RESERVAS (id_reserva, id_pasajero, id_viaje, id_estado_reserva, cantidad_cupos,
                     precio_total, observaciones, fecha_reserva)
VALUES (1, 1, 1, 2, 1, 85000, 'Necesito ir en el asiento trasero', SYSDATE);

INSERT INTO RESERVAS (id_reserva, id_pasajero, id_viaje, id_estado_reserva, cantidad_cupos,
                     precio_total, observaciones, fecha_reserva)
VALUES (2, 2, 2, 2, 2, 190000, 'Viajamos dos amigas', SYSDATE);

INSERT INTO RESERVAS (id_reserva, id_pasajero, id_viaje, id_estado_reserva, cantidad_cupos,
                     precio_total, observaciones, fecha_reserva)
VALUES (3, 3, 2, 2, 1, 95000, 'Sin equipaje', SYSDATE);

INSERT INTO RESERVAS (id_reserva, id_pasajero, id_viaje, id_estado_reserva, cantidad_cupos,
                     precio_total, observaciones, fecha_reserva)
VALUES (4, 1, 4, 2, 1, 90000, 'Confirmo reserva', SYSDATE);

-- ========== PAGOS ==========

INSERT INTO PAGOS (id_pago, id_usuario, id_reserva, id_metodo_pago, id_estado_pago, monto,
                  referencia_transaccion, fecha_pago)
VALUES (1, 1, 1, 1, 2, 85000, 'TRX-20260610-001', SYSDATE);

INSERT INTO PAGOS (id_pago, id_usuario, id_reserva, id_metodo_pago, id_estado_pago, monto,
                  referencia_transaccion, fecha_pago)
VALUES (2, 2, 2, 2, 2, 190000, 'TRX-20260610-002', SYSDATE);

INSERT INTO PAGOS (id_pago, id_usuario, id_reserva, id_metodo_pago, id_estado_pago, monto,
                  referencia_transaccion, fecha_pago)
VALUES (3, 3, 3, 3, 2, 95000, 'TRX-20260610-003', SYSDATE);

INSERT INTO PAGOS (id_pago, id_usuario, id_reserva, id_metodo_pago, id_estado_pago, monto,
                  referencia_transaccion, fecha_pago)
VALUES (4, 1, 4, 1, 2, 90000, 'TRX-20260612-001', SYSDATE);

-- ========== CALIFICACIONES ==========

INSERT INTO CALIFICACIONES (id_calificacion, id_usuario_origen, id_usuario_destino, id_viaje,
                           puntuacion, comentario, tipo_calificacion, fecha_calificacion)
VALUES (1, 1, 4, 1, 5.0, 'Conductor muy profesional, vehículo limpio', 'Conductor', SYSDATE);

INSERT INTO CALIFICACIONES (id_calificacion, id_usuario_origen, id_usuario_destino, id_viaje,
                           puntuacion, comentario, tipo_calificacion, fecha_calificacion)
VALUES (2, 4, 1, 1, 4.8, 'Pasajero educado y puntual', 'Pasajero', SYSDATE);

INSERT INTO CALIFICACIONES (id_calificacion, id_usuario_origen, id_usuario_destino, id_viaje,
                           puntuacion, comentario, tipo_calificacion, fecha_calificacion)
VALUES (3, 2, 5, 2, 5.0, 'Excelente conductor, llegamos a tiempo', 'Conductor', SYSDATE);

INSERT INTO CALIFICACIONES (id_calificacion, id_usuario_origen, id_usuario_destino, id_viaje,
                           puntuacion, comentario, tipo_calificacion, fecha_calificacion)
VALUES (4, 3, 5, 2, 5.0, 'Muy recomendado', 'Conductor', SYSDATE);

INSERT INTO CALIFICACIONES (id_calificacion, id_usuario_origen, id_usuario_destino, id_viaje,
                           puntuacion, comentario, tipo_calificacion, fecha_calificacion)
VALUES (5, 5, 2, 2, 4.8, 'Pasajeras agradables', 'Pasajero', SYSDATE);

-- ========== SOLICITUDES_CAMBIO_ROL ==========

INSERT INTO SOLICITUDES_CAMBIO_ROL (id_solicitud, id_usuario, rol_actual, rol_solicitado,
                                   estado, motivo, fecha_solicitud)
VALUES (1, 1, 1, 2, 'Aprobada', 'Quiero ofrecer viajes también', SYSDATE - 30);

INSERT INTO SOLICITUDES_CAMBIO_ROL (id_solicitud, id_usuario, rol_actual, rol_solicitado,
                                   estado, motivo, fecha_solicitud)
VALUES (2, 2, 1, 2, 'Pendiente', 'Necesito generar ingresos extra', SYSDATE - 5);

-- Confirmación
COMMIT;
SELECT 'Datos de prueba insertados exitosamente' AS STATUS FROM DUAL;

-- ========== RESUMEN DE DATOS INSERTADOS ==========
SELECT '====== USUARIOS ======' AS SECCION FROM DUAL;
SELECT id_usuario, nombre, apellido, correo, id_tipo_rol FROM USUARIOS ORDER BY id_usuario;

SELECT '====== VIAJES ======' AS SECCION FROM DUAL;
SELECT id_viaje, id_conductor, fecha_inicio, precio, cupos_disponibles FROM VIAJES ORDER BY id_viaje;

SELECT '====== RESERVAS ======' AS SECCION FROM DUAL;
SELECT id_reserva, id_pasajero, id_viaje, precio_total FROM RESERVAS ORDER BY id_reserva;

SELECT '====== PAGOS ======' AS SECCION FROM DUAL;
SELECT id_pago, id_usuario, monto FROM PAGOS ORDER BY id_pago;

SELECT '====== CALIFICACIONES ======' AS SECCION FROM DUAL;
SELECT id_calificacion, id_usuario_origen, id_usuario_destino, puntuacion FROM CALIFICACIONES ORDER BY id_calificacion;
