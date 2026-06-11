-- =============================================================================
-- SCRIPT PARA LIMPIAR USUARIOS DE PRUEBA EN CAR4YOU
-- =============================================================================
-- Este script elimina usuarios de prueba innecesarios manteniendo los importantes
-- PRECAUCIÓN: Hacer backup antes de ejecutar
-- =============================================================================

-- Verificar usuarios que serán eliminados
SELECT ID_USUARIO, NOMBRE, CORREO, ROL
FROM USUARIOS
WHERE NOMBRE LIKE '%Test%'
   OR NOMBRE LIKE '%test%'
   OR CORREO LIKE '%test%';

-- ============================================================================
-- OPCIÓN 1: ELIMINAR SOLO USUARIOS TEST (Recomendado)
-- ============================================================================

-- Eliminar usuarios Test específicos (sin afectar datos importantes)
DELETE FROM USUARIOS
WHERE ID_USUARIO IN (6, 7, 8, 9, 10, 12)
  AND (NOMBRE LIKE '%Test%' OR NOMBRE LIKE '%test%' OR CORREO LIKE '%test%');

-- Verificar que se eliminaron correctamente
SELECT COUNT(*) as "Usuarios Restantes" FROM USUARIOS;

SELECT ID_USUARIO, NOMBRE, CORREO, ROL
FROM USUARIOS
ORDER BY ID_USUARIO;

COMMIT;

-- ============================================================================
-- OPCIÓN 2: SCRIPT MÁS SEGURO CON VALIDACIÓN
-- ============================================================================
/*
DECLARE
  v_count NUMBER;
BEGIN
  -- Contar usuarios Test a eliminar
  SELECT COUNT(*) INTO v_count
  FROM USUARIOS
  WHERE NOMBRE LIKE '%Test%'
     OR NOMBRE LIKE '%test%'
     OR CORREO LIKE '%test%';

  DBMS_OUTPUT.PUT_LINE('Usuarios de prueba a eliminar: ' || v_count);

  -- Eliminar usuarios Test
  DELETE FROM USUARIOS
  WHERE NOMBRE LIKE '%Test%'
     OR NOMBRE LIKE '%test%'
     OR CORREO LIKE '%test%';

  DBMS_OUTPUT.PUT_LINE('Usuarios eliminados correctamente');

  -- Mostrar usuarios que permanecen
  DBMS_OUTPUT.PUT_LINE('=== USUARIOS IMPORTANTES QUE PERMANECEN ===');
  FOR rec IN (
    SELECT ID_USUARIO, NOMBRE, CORREO, ROL
    FROM USUARIOS
    ORDER BY ID_USUARIO
  ) LOOP
    DBMS_OUTPUT.PUT_LINE(rec.ID_USUARIO || ' | ' || rec.NOMBRE || ' | ' || rec.CORREO);
  END LOOP;

  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    ROLLBACK;
    DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
END;
/
*/

-- ============================================================================
-- OPCIÓN 3: ELIMINAR SELECTIVAMENTE POR ID (Máximo control)
-- ============================================================================
/*
-- Eliminar Test Users específicos
DELETE FROM USUARIOS WHERE ID_USUARIO = 6;  -- Test User
DELETE FROM USUARIOS WHERE ID_USUARIO = 7;  -- Test User
DELETE FROM USUARIOS WHERE ID_USUARIO = 8;  -- Test User
DELETE FROM USUARIOS WHERE ID_USUARIO = 9;  -- Test User
DELETE FROM USUARIOS WHERE ID_USUARIO = 10; -- Admin Test
DELETE FROM USUARIOS WHERE ID_USUARIO = 12; -- Pasajero Test

COMMIT;

-- Verificar resultado
SELECT * FROM USUARIOS ORDER BY ID_USUARIO;
*/

-- ============================================================================
-- USUARIOS IMPORTANTES QUE SE MANTIENEN
-- ============================================================================
-- ID 1: Juan Pérez (usuario real)
-- ID 2: Carlos López (usuario real)
-- ID 3: Admin Sistema (administrador del sistema)
-- ID 4: miguel (usuario principal)
-- ID 5: miguel (usuario principal)
-- ID 11: Conductor Test (puede usarse como dato de prueba del sistema)

-- ============================================================================
-- VERIFICACIÓN FINAL
-- ============================================================================
SELECT
  ID_USUARIO,
  NOMBRE,
  CORREO,
  ROL,
  FECHA_CREACION
FROM USUARIOS
ORDER BY ID_USUARIO;

-- Contar total de usuarios
SELECT COUNT(*) as "Total de Usuarios" FROM USUARIOS;

-- Agrupar por rol
SELECT ROL, COUNT(*) as "Cantidad"
FROM USUARIOS
GROUP BY ROL
ORDER BY ROL;
