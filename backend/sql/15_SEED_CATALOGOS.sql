-- ================================================================
-- 15 - SEED DE CATÁLOGOS (datos completos para los desplegables)
-- ----------------------------------------------------------------
-- Enriquece MARCAS_VEHICULOS, METODOS_PAGO y CIUDADES con muchos más
-- registros, para que los <select> de la app salgan completos.
--
-- IDs: las PK de estos catálogos son IDENTITY (GENERATED ALWAYS), así que
-- NO se insertan; los genera Oracle. Idempotente: cada fila se inserta solo
-- si su NOMBRE no existe ya (puedes re-ejecutarlo sin duplicar).
--
-- Requiere que las tablas y los catálogos base existan (02 → 05).
-- ================================================================

SET DEFINE OFF

-- ── MARCAS DE VEHÍCULOS ─────────────────────────────────────────
INSERT INTO MARCAS_VEHICULOS (NOMBRE)
SELECT col FROM (
  SELECT 'Mazda' col FROM DUAL UNION ALL SELECT 'Nissan' FROM DUAL UNION ALL
  SELECT 'Kia' FROM DUAL UNION ALL SELECT 'Volkswagen' FROM DUAL UNION ALL
  SELECT 'Renault' FROM DUAL UNION ALL SELECT 'Suzuki' FROM DUAL UNION ALL
  SELECT 'Mercedes-Benz' FROM DUAL UNION ALL SELECT 'BMW' FROM DUAL UNION ALL
  SELECT 'Audi' FROM DUAL UNION ALL SELECT 'Jeep' FROM DUAL UNION ALL
  SELECT 'Mitsubishi' FROM DUAL UNION ALL SELECT 'Subaru' FROM DUAL UNION ALL
  SELECT 'Peugeot' FROM DUAL UNION ALL SELECT 'Fiat' FROM DUAL UNION ALL
  SELECT 'Volvo' FROM DUAL UNION ALL SELECT 'BYD' FROM DUAL UNION ALL
  SELECT 'Tesla' FROM DUAL UNION ALL SELECT 'Dodge' FROM DUAL UNION ALL
  SELECT 'RAM' FROM DUAL UNION ALL SELECT 'JAC' FROM DUAL UNION ALL
  SELECT 'Changan' FROM DUAL UNION ALL SELECT 'MG' FROM DUAL UNION ALL
  SELECT 'Citroën' FROM DUAL UNION ALL SELECT 'Mini' FROM DUAL UNION ALL
  SELECT 'Land Rover' FROM DUAL
) src
WHERE NOT EXISTS (SELECT 1 FROM MARCAS_VEHICULOS m WHERE LOWER(m.NOMBRE) = LOWER(src.col));

-- ── MÉTODOS DE PAGO ─────────────────────────────────────────────
INSERT INTO METODOS_PAGO (NOMBRE)
SELECT col FROM (
  SELECT 'Nequi' col FROM DUAL UNION ALL SELECT 'Daviplata' FROM DUAL UNION ALL
  SELECT 'PSE' FROM DUAL UNION ALL SELECT 'Transferencia bancaria' FROM DUAL UNION ALL
  SELECT 'Código QR' FROM DUAL
) src
WHERE NOT EXISTS (SELECT 1 FROM METODOS_PAGO p WHERE LOWER(p.NOMBRE) = LOWER(src.col));

-- ── CIUDADES (con departamento) ─────────────────────────────────
INSERT INTO CIUDADES (NOMBRE, DEPARTAMENTO)
SELECT nom, dep FROM (
  SELECT 'Envigado' nom, 'Antioquia' dep FROM DUAL UNION ALL
  SELECT 'Itagüí','Antioquia' FROM DUAL UNION ALL
  SELECT 'Bello','Antioquia' FROM DUAL UNION ALL
  SELECT 'Sabaneta','Antioquia' FROM DUAL UNION ALL
  SELECT 'La Estrella','Antioquia' FROM DUAL UNION ALL
  SELECT 'Caldas','Antioquia' FROM DUAL UNION ALL
  SELECT 'Copacabana','Antioquia' FROM DUAL UNION ALL
  SELECT 'Girardota','Antioquia' FROM DUAL UNION ALL
  SELECT 'Rionegro','Antioquia' FROM DUAL UNION ALL
  SELECT 'Marinilla','Antioquia' FROM DUAL UNION ALL
  SELECT 'Apartadó','Antioquia' FROM DUAL UNION ALL
  SELECT 'Pereira','Risaralda' FROM DUAL UNION ALL
  SELECT 'Dosquebradas','Risaralda' FROM DUAL UNION ALL
  SELECT 'Manizales','Caldas' FROM DUAL UNION ALL
  SELECT 'Armenia','Quindío' FROM DUAL UNION ALL
  SELECT 'Cúcuta','Norte de Santander' FROM DUAL UNION ALL
  SELECT 'Ibagué','Tolima' FROM DUAL UNION ALL
  SELECT 'Villavicencio','Meta' FROM DUAL UNION ALL
  SELECT 'Santa Marta','Magdalena' FROM DUAL UNION ALL
  SELECT 'Pasto','Nariño' FROM DUAL UNION ALL
  SELECT 'Neiva','Huila' FROM DUAL UNION ALL
  SELECT 'Montería','Córdoba' FROM DUAL UNION ALL
  SELECT 'Sincelejo','Sucre' FROM DUAL UNION ALL
  SELECT 'Popayán','Cauca' FROM DUAL UNION ALL
  SELECT 'Tunja','Boyacá' FROM DUAL UNION ALL
  SELECT 'Valledupar','Cesar' FROM DUAL UNION ALL
  SELECT 'Riohacha','La Guajira' FROM DUAL UNION ALL
  SELECT 'Quibdó','Chocó' FROM DUAL UNION ALL
  SELECT 'Florencia','Caquetá' FROM DUAL UNION ALL
  SELECT 'Yopal','Casanare' FROM DUAL UNION ALL
  SELECT 'Soacha','Cundinamarca' FROM DUAL UNION ALL
  SELECT 'Zipaquirá','Cundinamarca' FROM DUAL UNION ALL
  SELECT 'Soledad','Atlántico' FROM DUAL UNION ALL
  SELECT 'Palmira','Valle del Cauca' FROM DUAL UNION ALL
  SELECT 'Tuluá','Valle del Cauca' FROM DUAL UNION ALL
  SELECT 'Buenaventura','Valle del Cauca' FROM DUAL
) src
WHERE NOT EXISTS (SELECT 1 FROM CIUDADES c WHERE LOWER(c.NOMBRE) = LOWER(src.nom));

COMMIT;
