-- ================================================================
-- 13 - FIX: contrasenas en TEXTO PLANO - Car4You
-- ----------------------------------------------------------------
-- El backend (index.ts /api/auth/login) compara la contrasena en
-- TEXTO PLANO:  user.CONTRASENA === password
-- (NO usa bcrypt, pese a lo que dicen .env/docs). Por eso un hash
-- bcrypt en CONTRASENA hace fallar el login.
--
-- Este script deja las credenciales en claro para que el login
-- funcione con tu backend actual. Idempotente.
-- Ejecutar como C##PPI con Run Script (F5).
-- ================================================================
SET DEFINE OFF

UPDATE USUARIOS SET CONTRASENA = 'password123'
 WHERE CORREO IN ('juan@email.com','carlos@email.com');

UPDATE USUARIOS SET CONTRASENA = 'admin123'
 WHERE CORREO = 'admin@email.com';

COMMIT;

SELECT CORREO, CONTRASENA, ID_ROL, ACTIVO
FROM USUARIOS
WHERE CORREO IN ('juan@email.com','carlos@email.com','admin@email.com')
ORDER BY CORREO;
