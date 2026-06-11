-- ================================================
-- Migración: agregar columnas de coordenadas a VIAJES
-- Ejecutar UNA sola vez.
-- ================================================

ALTER TABLE VIAJES ADD (
  LAT_ORIGEN  NUMBER(10, 7),
  LNG_ORIGEN  NUMBER(10, 7),
  LAT_DESTINO NUMBER(10, 7),
  LNG_DESTINO NUMBER(10, 7)
);

COMMIT;
