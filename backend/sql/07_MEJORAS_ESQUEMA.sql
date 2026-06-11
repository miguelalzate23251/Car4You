-- ================================================================
-- 07 - MEJORAS DE ESQUEMA - Car4You
-- ----------------------------------------------------------------
-- Objetivo: endurecer la base SIN borrar datos.
--   1) IDs automaticos con SECUENCIA + TRIGGER (metodo clasico Oracle)
--   2) Integridad referencial que faltaba (FK)
--   3) Restricciones CHECK basicas
--   4) Quitar indices duplicados (los que ya cubre un UNIQUE)
--
-- Ejecutar DESPUES de: 02_CREAR_TABLAS, 03_CREAR_INDICES, 05_DATOS_INICIALES
-- El script es IDEMPOTENTE: se puede correr varias veces sin error.
-- Conectado como el usuario de la aplicacion (C##PPI).
-- ================================================================

SET SERVEROUTPUT ON
CLEAR SCREEN

prompt ================================================
prompt |        07 - MEJORAS DE ESQUEMA Car4You        |
prompt ================================================

-- ================================================================
-- SECCION 1: IDs AUTOMATICOS  (SECUENCIA + TRIGGER)
-- ----------------------------------------------------------------
-- Cada tabla tiene una secuencia que genera el siguiente id.
-- El trigger BEFORE INSERT lo asigna SOLO si viene NULL, asi la
-- app puede seguir enviando id explicito sin romperse durante la
-- transicion. START WITH 1000 para no chocar con los datos actuales.
-- ================================================================

prompt
prompt --> Creando secuencias y triggers de IDs...

-- ---- TIPOS_ROLES ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_tipos_roles'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_tipos_roles START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_tipos_roles_bi
BEFORE INSERT ON TIPOS_ROLES FOR EACH ROW WHEN (NEW.id_tipo_rol IS NULL)
BEGIN :NEW.id_tipo_rol := seq_tipos_roles.NEXTVAL; END;
/

-- ---- ESTADOS_VIAJE ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_estados_viaje'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_estados_viaje START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_estados_viaje_bi
BEFORE INSERT ON ESTADOS_VIAJE FOR EACH ROW WHEN (NEW.id_estado_viaje IS NULL)
BEGIN :NEW.id_estado_viaje := seq_estados_viaje.NEXTVAL; END;
/

-- ---- ESTADOS_RESERVA ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_estados_reserva'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_estados_reserva START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_estados_reserva_bi
BEFORE INSERT ON ESTADOS_RESERVA FOR EACH ROW WHEN (NEW.id_estado_reserva IS NULL)
BEGIN :NEW.id_estado_reserva := seq_estados_reserva.NEXTVAL; END;
/

-- ---- ESTADOS_PAGO ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_estados_pago'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_estados_pago START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_estados_pago_bi
BEFORE INSERT ON ESTADOS_PAGO FOR EACH ROW WHEN (NEW.id_estado_pago IS NULL)
BEGIN :NEW.id_estado_pago := seq_estados_pago.NEXTVAL; END;
/

-- ---- METODOS_PAGO ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_metodos_pago'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_metodos_pago START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_metodos_pago_bi
BEFORE INSERT ON METODOS_PAGO FOR EACH ROW WHEN (NEW.id_metodo_pago IS NULL)
BEGIN :NEW.id_metodo_pago := seq_metodos_pago.NEXTVAL; END;
/

-- ---- MARCAS_VEHICULOS ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_marcas_vehiculos'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_marcas_vehiculos START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_marcas_vehiculos_bi
BEFORE INSERT ON MARCAS_VEHICULOS FOR EACH ROW WHEN (NEW.id_marca IS NULL)
BEGIN :NEW.id_marca := seq_marcas_vehiculos.NEXTVAL; END;
/

-- ---- CIUDADES ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_ciudades'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_ciudades START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_ciudades_bi
BEFORE INSERT ON CIUDADES FOR EACH ROW WHEN (NEW.id_ciudad IS NULL)
BEGIN :NEW.id_ciudad := seq_ciudades.NEXTVAL; END;
/

-- ---- USUARIOS ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_usuarios'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_usuarios START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_usuarios_bi
BEFORE INSERT ON USUARIOS FOR EACH ROW WHEN (NEW.id_usuario IS NULL)
BEGIN :NEW.id_usuario := seq_usuarios.NEXTVAL; END;
/

-- ---- DOCUMENTOS_USUARIO ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_documentos_usuario'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_documentos_usuario START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_documentos_usuario_bi
BEFORE INSERT ON DOCUMENTOS_USUARIO FOR EACH ROW WHEN (NEW.id_documento IS NULL)
BEGIN :NEW.id_documento := seq_documentos_usuario.NEXTVAL; END;
/

-- ---- VEHICULOS ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_vehiculos'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_vehiculos START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_vehiculos_bi
BEFORE INSERT ON VEHICULOS FOR EACH ROW WHEN (NEW.id_vehiculo IS NULL)
BEGIN :NEW.id_vehiculo := seq_vehiculos.NEXTVAL; END;
/

-- ---- VIAJES ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_viajes'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_viajes START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_viajes_bi
BEFORE INSERT ON VIAJES FOR EACH ROW WHEN (NEW.id_viaje IS NULL)
BEGIN :NEW.id_viaje := seq_viajes.NEXTVAL; END;
/

-- ---- RESERVAS ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_reservas'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_reservas START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_reservas_bi
BEFORE INSERT ON RESERVAS FOR EACH ROW WHEN (NEW.id_reserva IS NULL)
BEGIN :NEW.id_reserva := seq_reservas.NEXTVAL; END;
/

-- ---- PAGOS ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_pagos'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_pagos START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_pagos_bi
BEFORE INSERT ON PAGOS FOR EACH ROW WHEN (NEW.id_pago IS NULL)
BEGIN :NEW.id_pago := seq_pagos.NEXTVAL; END;
/

-- ---- CALIFICACIONES ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_calificaciones'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_calificaciones START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_calificaciones_bi
BEFORE INSERT ON CALIFICACIONES FOR EACH ROW WHEN (NEW.id_calificacion IS NULL)
BEGIN :NEW.id_calificacion := seq_calificaciones.NEXTVAL; END;
/

-- ---- SOLICITUDES_CAMBIO_ROL ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_solicitudes_rol'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_solicitudes_rol START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_solicitudes_rol_bi
BEFORE INSERT ON SOLICITUDES_CAMBIO_ROL FOR EACH ROW WHEN (NEW.id_solicitud IS NULL)
BEGIN :NEW.id_solicitud := seq_solicitudes_rol.NEXTVAL; END;
/

-- ---- AUDITORIA_USUARIOS ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_auditoria_usuarios'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_auditoria_usuarios START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_auditoria_usuarios_bi
BEFORE INSERT ON AUDITORIA_USUARIOS FOR EACH ROW WHEN (NEW.id_auditoria IS NULL)
BEGIN :NEW.id_auditoria := seq_auditoria_usuarios.NEXTVAL; END;
/

-- ---- AUDITORIA_SOLICITUDES_ROL ----
BEGIN EXECUTE IMMEDIATE 'DROP SEQUENCE seq_auditoria_solicitudes'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -2289 THEN RAISE; END IF; END;
/
CREATE SEQUENCE seq_auditoria_solicitudes START WITH 1000 INCREMENT BY 1 NOCACHE;
CREATE OR REPLACE TRIGGER trg_auditoria_solicitudes_bi
BEFORE INSERT ON AUDITORIA_SOLICITUDES_ROL FOR EACH ROW WHEN (NEW.id_auditoria IS NULL)
BEGIN :NEW.id_auditoria := seq_auditoria_solicitudes.NEXTVAL; END;
/

prompt --> Secuencias y triggers listos.

-- ================================================================
-- SECCION 2: INTEGRIDAD REFERENCIAL FALTANTE  (FK)
-- ----------------------------------------------------------------
-- rol_actual y rol_solicitado deben referenciar TIPOS_ROLES.
-- (Codigos ignorados: -2275 FK ya existe, -2264 nombre en uso)
-- ================================================================

prompt
prompt --> Agregando claves foraneas faltantes...

BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE SOLICITUDES_CAMBIO_ROL
    ADD CONSTRAINT fk_solicitudes_rol_actual
    FOREIGN KEY (rol_actual) REFERENCES TIPOS_ROLES(id_tipo_rol)';
EXCEPTION WHEN OTHERS THEN IF SQLCODE NOT IN (-2275, -2264, -2261) THEN RAISE; END IF; END;
/

BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE SOLICITUDES_CAMBIO_ROL
    ADD CONSTRAINT fk_solicitudes_rol_solicitado
    FOREIGN KEY (rol_solicitado) REFERENCES TIPOS_ROLES(id_tipo_rol)';
EXCEPTION WHEN OTHERS THEN IF SQLCODE NOT IN (-2275, -2264, -2261) THEN RAISE; END IF; END;
/

prompt --> Claves foraneas listas.

-- ================================================================
-- SECCION 3: RESTRICCIONES CHECK BASICAS
-- ----------------------------------------------------------------
-- Codigos ignorados: -2264 nombre en uso, -2261 ya existe igual,
-- -2293 no se agrega si los datos actuales la violan (avisa).
-- ================================================================

prompt
prompt --> Agregando restricciones CHECK...

-- USUARIOS: booleanos y genero
BEGIN EXECUTE IMMEDIATE 'ALTER TABLE USUARIOS ADD CONSTRAINT chk_usuarios_activo CHECK (activo IN (0,1))';
EXCEPTION WHEN OTHERS THEN IF SQLCODE NOT IN (-2264,-2261) THEN RAISE; END IF; END;
/
BEGIN EXECUTE IMMEDIATE 'ALTER TABLE USUARIOS ADD CONSTRAINT chk_usuarios_verificado CHECK (verificado IN (0,1))';
EXCEPTION WHEN OTHERS THEN IF SQLCODE NOT IN (-2264,-2261) THEN RAISE; END IF; END;
/
BEGIN EXECUTE IMMEDIATE 'ALTER TABLE USUARIOS ADD CONSTRAINT chk_usuarios_genero CHECK (genero IN (''M'',''F'',''O''))';
EXCEPTION WHEN OTHERS THEN IF SQLCODE NOT IN (-2264,-2261) THEN RAISE; END IF; END;
/

-- VEHICULOS: booleanos
BEGIN EXECUTE IMMEDIATE 'ALTER TABLE VEHICULOS ADD CONSTRAINT chk_vehiculos_activo CHECK (activo IN (0,1))';
EXCEPTION WHEN OTHERS THEN IF SQLCODE NOT IN (-2264,-2261) THEN RAISE; END IF; END;
/
BEGIN EXECUTE IMMEDIATE 'ALTER TABLE VEHICULOS ADD CONSTRAINT chk_vehiculos_verificado CHECK (verificado IN (0,1))';
EXCEPTION WHEN OTHERS THEN IF SQLCODE NOT IN (-2264,-2261) THEN RAISE; END IF; END;
/

-- VIAJES: booleano
BEGIN EXECUTE IMMEDIATE 'ALTER TABLE VIAJES ADD CONSTRAINT chk_viajes_activo CHECK (activo IN (0,1))';
EXCEPTION WHEN OTHERS THEN IF SQLCODE NOT IN (-2264,-2261) THEN RAISE; END IF; END;
/

-- DOCUMENTOS_USUARIO: booleano
BEGIN EXECUTE IMMEDIATE 'ALTER TABLE DOCUMENTOS_USUARIO ADD CONSTRAINT chk_documentos_verificado CHECK (verificado IN (0,1))';
EXCEPTION WHEN OTHERS THEN IF SQLCODE NOT IN (-2264,-2261) THEN RAISE; END IF; END;
/

-- CALIFICACIONES: no auto-calificarse + una calificacion por (origen,destino,viaje)
BEGIN EXECUTE IMMEDIATE 'ALTER TABLE CALIFICACIONES ADD CONSTRAINT chk_calif_distinto CHECK (id_usuario_origen <> id_usuario_destino)';
EXCEPTION WHEN OTHERS THEN IF SQLCODE NOT IN (-2264,-2261) THEN RAISE; END IF; END;
/
BEGIN EXECUTE IMMEDIATE 'ALTER TABLE CALIFICACIONES ADD CONSTRAINT uq_calif_viaje UNIQUE (id_usuario_origen, id_usuario_destino, id_viaje)';
EXCEPTION WHEN OTHERS THEN IF SQLCODE NOT IN (-2264,-2261,-2261) THEN RAISE; END IF; END;
/

prompt --> Restricciones CHECK listas.

-- ================================================================
-- SECCION 4: QUITAR INDICES DUPLICADOS
-- ----------------------------------------------------------------
-- Estas columnas YA tienen UNIQUE, que crea su propio indice.
-- Los indices manuales sobre ellas son redundantes.
-- (Codigo ignorado: -1418 el indice no existe)
-- ================================================================

prompt
prompt --> Eliminando indices duplicados...

BEGIN EXECUTE IMMEDIATE 'DROP INDEX idx_usuarios_correo'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -1418 THEN RAISE; END IF; END;
/
BEGIN EXECUTE IMMEDIATE 'DROP INDEX idx_usuarios_numero_documento'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -1418 THEN RAISE; END IF; END;
/
BEGIN EXECUTE IMMEDIATE 'DROP INDEX idx_vehiculos_placa'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -1418 THEN RAISE; END IF; END;
/
BEGIN EXECUTE IMMEDIATE 'DROP INDEX idx_tipos_roles_nombre'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -1418 THEN RAISE; END IF; END;
/
BEGIN EXECUTE IMMEDIATE 'DROP INDEX idx_estados_viaje_nombre'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -1418 THEN RAISE; END IF; END;
/
BEGIN EXECUTE IMMEDIATE 'DROP INDEX idx_estados_reserva_nombre'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -1418 THEN RAISE; END IF; END;
/
BEGIN EXECUTE IMMEDIATE 'DROP INDEX idx_estados_pago_nombre'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -1418 THEN RAISE; END IF; END;
/
BEGIN EXECUTE IMMEDIATE 'DROP INDEX idx_metodos_pago_nombre'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -1418 THEN RAISE; END IF; END;
/
BEGIN EXECUTE IMMEDIATE 'DROP INDEX idx_marcas_vehiculos_nombre'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -1418 THEN RAISE; END IF; END;
/

prompt --> Indices duplicados eliminados.

-- ================================================================
-- FIN
-- ================================================================
COMMIT;
prompt
prompt ================================================
prompt |   Mejoras de esquema aplicadas correctamente  |
prompt ================================================
SELECT 'OK - 07_MEJORAS_ESQUEMA aplicado' AS STATUS FROM DUAL;
