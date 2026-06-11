-- ================================================
-- SCRIPT DE CREACION DE INDICES
-- Car4You - Base de Datos
-- Optimización de performance en consultas frecuentes
-- ================================================

-- ========== INDICES EN TABLAS DE CATALOGO ==========

-- Índices en TIPOS_ROLES
CREATE INDEX idx_tipos_roles_nombre ON TIPOS_ROLES(nombre);
CREATE INDEX idx_tipos_roles_activo ON TIPOS_ROLES(activo);

-- Índices en ESTADOS_VIAJE
CREATE INDEX idx_estados_viaje_nombre ON ESTADOS_VIAJE(nombre);

-- Índices en ESTADOS_RESERVA
CREATE INDEX idx_estados_reserva_nombre ON ESTADOS_RESERVA(nombre);

-- Índices en ESTADOS_PAGO
CREATE INDEX idx_estados_pago_nombre ON ESTADOS_PAGO(nombre);

-- Índices en METODOS_PAGO
CREATE INDEX idx_metodos_pago_nombre ON METODOS_PAGO(nombre);
CREATE INDEX idx_metodos_pago_activo ON METODOS_PAGO(activo);

-- Índices en MARCAS_VEHICULOS
CREATE INDEX idx_marcas_vehiculos_nombre ON MARCAS_VEHICULOS(nombre);

-- Índices en CIUDADES
CREATE INDEX idx_ciudades_nombre ON CIUDADES(nombre);
CREATE INDEX idx_ciudades_departamento ON CIUDADES(departamento);
CREATE INDEX idx_ciudades_activa ON CIUDADES(activa);

-- ========== INDICES EN TABLAS PRINCIPALES ==========

-- Índices en USUARIOS
CREATE INDEX idx_usuarios_correo ON USUARIOS(correo);
CREATE INDEX idx_usuarios_numero_documento ON USUARIOS(numero_documento);
CREATE INDEX idx_usuarios_id_tipo_rol ON USUARIOS(id_tipo_rol);
CREATE INDEX idx_usuarios_activo ON USUARIOS(activo);
CREATE INDEX idx_usuarios_verificado ON USUARIOS(verificado);
CREATE INDEX idx_usuarios_calificacion ON USUARIOS(calificacion_promedio);
CREATE INDEX idx_usuarios_fecha_registro ON USUARIOS(fecha_registro);

-- Índices en DOCUMENTOS_USUARIO
CREATE INDEX idx_documentos_usuario_id_usuario ON DOCUMENTOS_USUARIO(id_usuario);
CREATE INDEX idx_documentos_usuario_tipo ON DOCUMENTOS_USUARIO(tipo_documento);
CREATE INDEX idx_documentos_usuario_verificado ON DOCUMENTOS_USUARIO(verificado);

-- Índices en VEHICULOS
CREATE INDEX idx_vehiculos_id_usuario ON VEHICULOS(id_usuario);
CREATE INDEX idx_vehiculos_id_marca ON VEHICULOS(id_marca);
CREATE INDEX idx_vehiculos_placa ON VEHICULOS(placa);
CREATE INDEX idx_vehiculos_activo ON VEHICULOS(activo);
CREATE INDEX idx_vehiculos_verificado ON VEHICULOS(verificado);
CREATE INDEX idx_vehiculos_fecha_registro ON VEHICULOS(fecha_registro);

-- Índices en VIAJES
CREATE INDEX idx_viajes_id_conductor ON VIAJES(id_conductor);
CREATE INDEX idx_viajes_id_vehiculo ON VIAJES(id_vehiculo);
CREATE INDEX idx_viajes_id_ciudad_origen ON VIAJES(id_ciudad_origen);
CREATE INDEX idx_viajes_id_ciudad_destino ON VIAJES(id_ciudad_destino);
CREATE INDEX idx_viajes_id_estado ON VIAJES(id_estado_viaje);
CREATE INDEX idx_viajes_fecha_inicio ON VIAJES(fecha_inicio);
CREATE INDEX idx_viajes_activo ON VIAJES(activo);
-- Índice compuesto para búsquedas frecuentes
CREATE INDEX idx_viajes_origen_destino_fecha ON VIAJES(id_ciudad_origen, id_ciudad_destino, fecha_inicio);
CREATE INDEX idx_viajes_conductor_fecha ON VIAJES(id_conductor, fecha_inicio);

-- Índices en RESERVAS
CREATE INDEX idx_reservas_id_pasajero ON RESERVAS(id_pasajero);
CREATE INDEX idx_reservas_id_viaje ON RESERVAS(id_viaje);
CREATE INDEX idx_reservas_id_estado ON RESERVAS(id_estado_reserva);
CREATE INDEX idx_reservas_fecha_reserva ON RESERVAS(fecha_reserva);
-- Índice compuesto para búsquedas de reservas por pasajero
CREATE INDEX idx_reservas_pasajero_fecha ON RESERVAS(id_pasajero, fecha_reserva);
-- Índice compuesto para búsquedas de reservas por viaje
CREATE INDEX idx_reservas_viaje_estado ON RESERVAS(id_viaje, id_estado_reserva);

-- Índices en PAGOS
CREATE INDEX idx_pagos_id_usuario ON PAGOS(id_usuario);
CREATE INDEX idx_pagos_id_reserva ON PAGOS(id_reserva);
CREATE INDEX idx_pagos_id_metodo ON PAGOS(id_metodo_pago);
CREATE INDEX idx_pagos_id_estado ON PAGOS(id_estado_pago);
CREATE INDEX idx_pagos_fecha_pago ON PAGOS(fecha_pago);
-- Índice compuesto para búsquedas de pagos por usuario
CREATE INDEX idx_pagos_usuario_fecha ON PAGOS(id_usuario, fecha_pago);
-- Índice compuesto para búsquedas de pagos por estado
CREATE INDEX idx_pagos_estado_fecha ON PAGOS(id_estado_pago, fecha_pago);

-- Índices en CALIFICACIONES
CREATE INDEX idx_calificaciones_id_usuario_origen ON CALIFICACIONES(id_usuario_origen);
CREATE INDEX idx_calificaciones_id_usuario_destino ON CALIFICACIONES(id_usuario_destino);
CREATE INDEX idx_calificaciones_id_viaje ON CALIFICACIONES(id_viaje);
CREATE INDEX idx_calificaciones_puntuacion ON CALIFICACIONES(puntuacion);
CREATE INDEX idx_calificaciones_fecha ON CALIFICACIONES(fecha_calificacion);
-- Índice compuesto para búsquedas por usuario destino
CREATE INDEX idx_calificaciones_usuario_destino_fecha ON CALIFICACIONES(id_usuario_destino, fecha_calificacion);

-- Índices en SOLICITUDES_CAMBIO_ROL
CREATE INDEX idx_solicitudes_id_usuario ON SOLICITUDES_CAMBIO_ROL(id_usuario);
CREATE INDEX idx_solicitudes_estado ON SOLICITUDES_CAMBIO_ROL(estado);
CREATE INDEX idx_solicitudes_fecha ON SOLICITUDES_CAMBIO_ROL(fecha_solicitud);
-- Índice compuesto para búsquedas de solicitudes pendientes
CREATE INDEX idx_solicitudes_estado_fecha ON SOLICITUDES_CAMBIO_ROL(estado, fecha_solicitud);

-- ========== INDICES EN TABLAS DE AUDITORIA ==========

-- Índices en AUDITORIA_USUARIOS
CREATE INDEX idx_auditoria_usuarios_id_usuario ON AUDITORIA_USUARIOS(id_usuario);
CREATE INDEX idx_auditoria_usuarios_accion ON AUDITORIA_USUARIOS(accion);
CREATE INDEX idx_auditoria_usuarios_fecha ON AUDITORIA_USUARIOS(fecha_accion);
-- Índice compuesto para búsquedas de auditoría por usuario
CREATE INDEX idx_auditoria_usuarios_usuario_fecha ON AUDITORIA_USUARIOS(id_usuario, fecha_accion);

-- Índices en AUDITORIA_SOLICITUDES_ROL
CREATE INDEX idx_auditoria_solicitudes_id_solicitud ON AUDITORIA_SOLICITUDES_ROL(id_solicitud);
CREATE INDEX idx_auditoria_solicitudes_accion ON AUDITORIA_SOLICITUDES_ROL(accion);
CREATE INDEX idx_auditoria_solicitudes_fecha ON AUDITORIA_SOLICITUDES_ROL(fecha_accion);
-- Índice compuesto para búsquedas de auditoría por solicitud
CREATE INDEX idx_auditoria_solicitudes_solicitud_fecha ON AUDITORIA_SOLICITUDES_ROL(id_solicitud, fecha_accion);

-- Confirmación
COMMIT;
SELECT 'Índices creados exitosamente' AS STATUS FROM DUAL;
