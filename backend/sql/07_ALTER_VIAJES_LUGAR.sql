-- ================================================
-- Migración: agregar LUGAR_ORIGEN y LUGAR_DESTINO a VIAJES
-- Ejecutar UNA sola vez si la tabla no tiene estas columnas.
-- ================================================

ALTER TABLE VIAJES ADD (
  LUGAR_ORIGEN  VARCHAR2(255),
  LUGAR_DESTINO VARCHAR2(255)
);

-- Rellenar filas existentes con el nombre de ciudad como fallback
UPDATE VIAJES v
SET    LUGAR_ORIGEN  = (SELECT c.NOMBRE FROM CIUDADES c WHERE c.ID_CIUDAD = v.ID_CIUDAD_ORIGEN),
       LUGAR_DESTINO = (SELECT c.NOMBRE FROM CIUDADES c WHERE c.ID_CIUDAD = v.ID_CIUDAD_DESTINO)
WHERE  LUGAR_ORIGEN IS NULL;

COMMIT;
