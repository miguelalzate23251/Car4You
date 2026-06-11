-- ================================================
-- ESQUEMA DE LA BASE DE DATOS
-- Car4You - Documentación Técnica
-- ================================================

-- VISTA GENERAL DE TODAS LAS TABLAS Y COLUMNAS

SELECT
  'TABLAS DE CATALOGO' AS CATEGORIA,
  table_name AS TABLA,
  COUNT(*) AS TOTAL_COLUMNAS,
  'Contiene valores predeterminados y configuraciones del sistema' AS DESCRIPCION
FROM user_tables
WHERE table_name IN ('TIPOS_ROLES', 'ESTADOS_VIAJE', 'ESTADOS_RESERVA', 'ESTADOS_PAGO', 'METODOS_PAGO', 'MARCAS_VEHICULOS', 'CIUDADES')
GROUP BY table_name
ORDER BY table_name;

SELECT
  'TABLAS PRINCIPALES' AS CATEGORIA,
  table_name AS TABLA,
  COUNT(*) AS TOTAL_COLUMNAS,
  'Contiene datos operacionales principales del sistema' AS DESCRIPCION
FROM user_tables
WHERE table_name IN ('USUARIOS', 'DOCUMENTOS_USUARIO', 'VEHICULOS', 'VIAJES', 'RESERVAS', 'PAGOS', 'CALIFICACIONES', 'SOLICITUDES_CAMBIO_ROL')
GROUP BY table_name
ORDER BY table_name;

SELECT
  'TABLAS DE AUDITORIA' AS CATEGORIA,
  table_name AS TABLA,
  COUNT(*) AS TOTAL_COLUMNAS,
  'Contiene registros de auditoría y trazabilidad' AS DESCRIPCION
FROM user_tables
WHERE table_name IN ('AUDITORIA_USUARIOS', 'AUDITORIA_SOLICITUDES_ROL')
GROUP BY table_name
ORDER BY table_name;

-- ================================================
-- DETALLE DE COLUMNAS POR TABLA
-- ================================================

-- TIPOS_ROLES
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: TIPOS_ROLES');
DBMS_OUTPUT.PUT_LINE('Descripción: Catálogo de tipos de roles (Pasajero, Conductor, Administrador)');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'TIPOS_ROLES' ORDER BY column_id;

-- ESTADOS_VIAJE
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: ESTADOS_VIAJE');
DBMS_OUTPUT.PUT_LINE('Descripción: Estados posibles de un viaje (Programado, En Curso, Completado, Cancelado)');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'ESTADOS_VIAJE' ORDER BY column_id;

-- ESTADOS_RESERVA
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: ESTADOS_RESERVA');
DBMS_OUTPUT.PUT_LINE('Descripción: Estados posibles de una reserva (Pendiente, Confirmada, Rechazada, Cancelada)');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'ESTADOS_RESERVA' ORDER BY column_id;

-- ESTADOS_PAGO
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: ESTADOS_PAGO');
DBMS_OUTPUT.PUT_LINE('Descripción: Estados posibles de un pago (Pendiente, Completado, Fallido, Reembolsado)');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'ESTADOS_PAGO' ORDER BY column_id;

-- METODOS_PAGO
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: METODOS_PAGO');
DBMS_OUTPUT.PUT_LINE('Descripción: Métodos de pago disponibles (Tarjeta Crédito, Tarjeta Débito, Billetera Digital, etc)');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'METODOS_PAGO' ORDER BY column_id;

-- MARCAS_VEHICULOS
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: MARCAS_VEHICULOS');
DBMS_OUTPUT.PUT_LINE('Descripción: Catálogo de marcas de vehículos (Toyota, Honda, Chevrolet, etc)');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'MARCAS_VEHICULOS' ORDER BY column_id;

-- CIUDADES
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: CIUDADES');
DBMS_OUTPUT.PUT_LINE('Descripción: Catálogo de ciudades disponibles para viajes');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'CIUDADES' ORDER BY column_id;

-- USUARIOS
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: USUARIOS');
DBMS_OUTPUT.PUT_LINE('Descripción: Tabla principal con todos los usuarios del sistema (Pasajeros, Conductores, Administradores)');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'USUARIOS' ORDER BY column_id;

-- DOCUMENTOS_USUARIO
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: DOCUMENTOS_USUARIO');
DBMS_OUTPUT.PUT_LINE('Descripción: Documentos de identidad y otros documentos de los usuarios');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'DOCUMENTOS_USUARIO' ORDER BY column_id;

-- VEHICULOS
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: VEHICULOS');
DBMS_OUTPUT.PUT_LINE('Descripción: Vehículos registrados por los conductores');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'VEHICULOS' ORDER BY column_id;

-- VIAJES
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: VIAJES');
DBMS_OUTPUT.PUT_LINE('Descripción: Viajes publicados por los conductores (Operación principal)');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'VIAJES' ORDER BY column_id;

-- RESERVAS
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: RESERVAS');
DBMS_OUTPUT.PUT_LINE('Descripción: Reservas realizadas por pasajeros para viajes específicos');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'RESERVAS' ORDER BY column_id;

-- PAGOS
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: PAGOS');
DBMS_OUTPUT.PUT_LINE('Descripción: Pagos realizados por pasajeros para sus reservas');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'PAGOS' ORDER BY column_id;

-- CALIFICACIONES
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: CALIFICACIONES');
DBMS_OUTPUT.PUT_LINE('Descripción: Calificaciones mutuas entre pasajeros y conductores');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'CALIFICACIONES' ORDER BY column_id;

-- SOLICITUDES_CAMBIO_ROL
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: SOLICITUDES_CAMBIO_ROL');
DBMS_OUTPUT.PUT_LINE('Descripción: Solicitudes de usuarios para cambiar su rol (Pasajero <-> Conductor)');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'SOLICITUDES_CAMBIO_ROL' ORDER BY column_id;

-- AUDITORIA_USUARIOS
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: AUDITORIA_USUARIOS');
DBMS_OUTPUT.PUT_LINE('Descripción: Registro de auditoría de acciones de usuarios (Logins, Cambios de Perfil, etc)');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'AUDITORIA_USUARIOS' ORDER BY column_id;

-- AUDITORIA_SOLICITUDES_ROL
DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('TABLA: AUDITORIA_SOLICITUDES_ROL');
DBMS_OUTPUT.PUT_LINE('Descripción: Registro de auditoría de cambios en solicitudes de roles');
DBMS_OUTPUT.PUT_LINE('===============================================');
SELECT column_name, data_type, nullable, column_id FROM user_tab_columns WHERE table_name = 'AUDITORIA_SOLICITUDES_ROL' ORDER BY column_id;

-- ================================================
-- DIAGRAMA DE RELACIONES
-- ================================================

DBMS_OUTPUT.PUT_LINE('===============================================');
DBMS_OUTPUT.PUT_LINE('DIAGRAMA DE RELACIONES ENTRE TABLAS');
DBMS_OUTPUT.PUT_LINE('===============================================');

/*
┌─────────────────────────────────────────────────────────────────┐
│                     TABLAS DE CATALOGO                          │
├─────────────────────────────────────────────────────────────────┤
│ TIPOS_ROLES (1)  ◄────────────────────────────────────────┐    │
│ ESTADOS_VIAJE (7)                                         │    │
│ ESTADOS_RESERVA (4)                                      │    │
│ ESTADOS_PAGO (4)                                         │    │
│ METODOS_PAGO (5+)                                        │    │
│ MARCAS_VEHICULOS (100+)                                  │    │
│ CIUDADES (50+)                                          │    │
└──────────────────────────────────────────────────────────┼─────┘
                                                           │
                                                           │
           ┌──────────────────────────────────────────────┘
           │
           ▼
    ┌─────────────────────────────────────────────────────────────┐
    │                    USUARIOS                                 │
    │  (Pasajeros + Conductores + Administradores)              │
    └──────┬──────────────────────────────────────────────────────┘
           │
           ├─────────────────────────────────┬─────────────────────┐
           ▼                                 ▼                     ▼
    ┌─────────────────┐            ┌──────────────────┐  ┌──────────────┐
    │DOCUMENTOS_      │            │    VEHICULOS     │  │SOLICITUDES   │
    │USUARIO          │            │  (FK: usuario)   │  │CAMBIO_ROL    │
    └─────────────────┘            └──────┬───────────┘  └──────────────┘
                                          │
                                          ▼
                                    ┌─────────────────────────┐
                                    │      VIAJES             │
                                    │  (FK: conductor)        │
                                    │  (FK: vehiculo)         │
                                    │  (FK: ciudad_origen)    │
                                    │  (FK: ciudad_destino)   │
                                    │  (FK: estado_viaje)     │
                                    └──────────┬──────────────┘
                                               │
                                               ▼
                                    ┌─────────────────────────┐
                                    │     RESERVAS            │
                                    │  (FK: pasajero)         │
                                    │  (FK: viaje)            │
                                    │  (FK: estado_reserva)   │
                                    └──────────┬──────────────┘
                                               │
                                               ├──────────┬─────────────┐
                                               ▼          ▼             ▼
                                    ┌──────────────────┐ ┌──────────────────────┐
                                    │     PAGOS        │ │  CALIFICACIONES      │
                                    │  (FK: usuario)   │ │  (FK: usuario_origen)│
                                    │  (FK: reserva)   │ │  (FK: usuario_destino
                                    │  (FK: metodo)    │ │  (FK: viaje)         │
                                    │  (FK: estado)    │ └──────────────────────┘
                                    └──────────────────┘

TABLAS DE AUDITORIA (Registran cambios):
    ▼
┌─────────────────────────────┐
│ AUDITORIA_USUARIOS          │
│ AUDITORIA_SOLICITUDES_ROL   │
└─────────────────────────────┘
*/

-- ================================================
-- RESUMEN ESTADISTICO
-- ================================================

SELECT
  COUNT(*) AS TOTAL_TABLAS,
  SUM(num_rows) AS TOTAL_REGISTROS
FROM user_tables;

SELECT
  table_name,
  num_rows AS REGISTROS_ACTUALES,
  ROUND(bytes/1024/1024, 2) AS TAMAÑO_MB
FROM user_tables
ORDER BY num_rows DESC;

-- Confirmación
COMMIT;
SELECT 'Esquema documentado exitosamente' AS STATUS FROM DUAL;
