# 🚀 Instrucciones de Implementación

## Paso 1: Detener el servidor actual (si está corriendo)

En la terminal donde corre el backend:
```bash
# Presiona: Ctrl + C
```

---

## Paso 2: Verificar archivos actualizados

Verifica que estos archivos hayan sido modificados:

```bash
ls -la backend/index.ts
ls -la backend/setup-test-users.js
ls -la backend/package.json
cat backend/.env
```

Deberías ver:
- ✅ `backend/index.ts` - Actualizado
- ✅ `backend/setup-test-users.js` - Actualizado
- ✅ `backend/package.json` - bcryptjs removido
- ✅ `backend/.env` - Contiene `ENCRYPTION_KEY`

---

## Paso 3: Cambiar la clave de encriptación (IMPORTANTE)

### En Windows (Windows Notepad o VSCode):
```bash
# Abre backend/.env con tu editor favorito
# Encuentra esta línea:
ENCRYPTION_KEY="tu_clave_secreta_super_segura_min_32_caracteres_2024"

# Reemplázala con algo como:
ENCRYPTION_KEY="M1C1ave_S3cur@_Para_Encrypt@r_C0ntr@sen@s_2024_C4r4You"
```

### Requisitos para la clave:
- Mínimo **32 caracteres**
- Mezcla de mayúsculas, minúsculas, números y símbolos
- Única para tu ambiente

### Ejemplo seguro:
```env
ENCRYPTION_KEY="pP9$kL2@mX5&nQ1#vY8*rJ4^sT6!uW3%zH7"
```

---

## Paso 4: Instalar dependencias actualizadas

En la terminal, dentro de la carpeta `backend`:

```bash
cd backend

# Limpiar node_modules (opcional pero recomendado)
rm -rf node_modules
rm package-lock.json

# Instalar dependencias nuevamente
npm install

# Verificar que bcryptjs NO está
npm ls | grep bcryptjs
# Debería mostrar nada o "npm ERR!" (eso es bueno)
```

---

## Paso 5: Regenerar usuarios de prueba (opcional pero recomendado)

Si ya tienes usuarios en la base de datos con contraseñas hasheadas antiguas:

```bash
# Desde la carpeta backend
node setup-test-users.js
```

Deberías ver:
```
📡 Conectando a Oracle Database...

✅ Conexión establecida

═══════════════════════════════════════════════════════════
🔐 CREANDO USUARIOS DE PRUEBA
═══════════════════════════════════════════════════════════

✅ Usuario ADMIN creado
✅ Usuario CONDUCTOR creado
✅ Usuario PASAJERO creado

═══════════════════════════════════════════════════════════
📋 CREDENCIALES DE PRUEBA
═══════════════════════════════════════════════════════════

🔓 ADMIN
  Correo:     admin@test.com
  Contraseña: admin123

🚗 CONDUCTOR
  Correo:     conductor@test.com
  Contraseña: conductor123

👤 PASAJERO
  Correo:     pasajero@test.com
  Contraseña: pasajero123

═══════════════════════════════════════════════════════════
✅ LISTO - Usa estas credenciales para testing
═══════════════════════════════════════════════════════════
```

---

## Paso 6: Iniciar el servidor

```bash
# Desde la carpeta backend
npm run dev

# O si prefieres:
npm start
```

Deberías ver algo como:
```
📁 Cargando .env desde: /ruta/al/backend/.env
🔐 DB_USER: C##PPI
🔐 DB_PASSWORD: ✅ Establecido
🔐 DB_CONNECTION_STRING: localhost:1521/xe
🚀 Servidor ejecutándose en puerto 3001
```

---

## Paso 7: Verificar que funciona (Test)

### Test 1: Registrar un nuevo usuario

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Test User",
    "correo": "testuser@example.com",
    "password": "testpass123",
    "confirmPassword": "testpass123"
  }'
```

Respuesta esperada:
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "user": {
    "id": 123,
    "nombre": "Test User",
    "correo": "testuser@example.com",
    "rol": "pasajero"
  }
}
```

---

### Test 2: Login con el nuevo usuario

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "correo": "testuser@example.com",
    "contrasena": "testpass123"
  }'
```

Respuesta esperada:
```json
{
  "success": true,
  "message": "Inicio de sesión exitoso",
  "user": {
    "id": 123,
    "nombre": "Test User",
    "correo": "testuser@example.com",
    "rol": "pasajero"
  }
}
```

---

### Test 3: Verificar que la contraseña está encriptada en BD

Conectate a tu base de datos Oracle y ejecuta:

```sql
SELECT correo, contrasena FROM usuarios WHERE correo = 'testuser@example.com';
```

Deberías ver algo como:
```
CORREO                    CONTRASENA
testuser@example.com      a1b2c3d4e5f6...:c9b8a7f6e5d4...
```

La contraseña estará en formato: `iv_hex:encrypted_hex` ✅

---

### Test 4: Login con contraseña incorrecta

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "correo": "testuser@example.com",
    "contrasena": "wrongpassword"
  }'
```

Respuesta esperada:
```json
{
  "success": false,
  "message": "Credenciales inválidas",
  "error": "INVALID_CREDENTIALS"
}
```

---

## ✅ Checklist de Verificación

- [ ] `.env` tiene `ENCRYPTION_KEY` con una clave segura
- [ ] `npm install` ejecutado exitosamente
- [ ] `bcryptjs` no aparece en `npm ls`
- [ ] Usuarios de prueba creados (opcional)
- [ ] Servidor inicia sin errores
- [ ] Test 1: Registro exitoso
- [ ] Test 2: Login exitoso
- [ ] Test 3: Contraseña está encriptada en BD
- [ ] Test 4: Login con contraseña incorrecta falla

---

## 🐛 Solución de Problemas

### Error: "Cannot find module 'bcryptjs'"
**Solución:**
```bash
# Ir a backend
cd backend
# Limpiar e instalar
rm -rf node_modules
npm install
```

### Error: "ENCRYPTION_KEY not found"
**Solución:**
```bash
# Verificar .env existe y tiene ENCRYPTION_KEY
cat .env | grep ENCRYPTION_KEY

# Si no está, agregarlo manualmente:
echo 'ENCRYPTION_KEY="tu_clave_segura"' >> .env
```

### Error: "Invalid session format" en login
**Solución:**
- Asegúrate de que la contraseña en BD esté en formato `iv:encrypted`
- Si no, regenera los usuarios: `node setup-test-users.js`

### Error: "Credenciales inválidas" en login correcto
**Posibles causas:**
1. La clave `ENCRYPTION_KEY` cambió
2. Las contraseñas antiguas son hasheadas (no encriptadas)
3. El usuario no existe en BD

**Solución:**
```bash
# Regenerar usuarios de prueba
node setup-test-users.js

# O crear un nuevo usuario desde cero
```

---

## 📚 Documentación Adicional

Ver también:
- `backend/ENCRYPTION_CHANGES.md` - Documentación técnica completa
- `RESUMEN_CAMBIOS.md` - Resumen de cambios
- `CAMBIOS_CODIGO.md` - Comparativa de código

---

## 🔒 Notas de Seguridad

### Antes de ir a Producción:

1. **Cambiar la clave de encriptación**
   ```env
   ENCRYPTION_KEY="una_clave_muy_segura_y_unica_para_tu_ambiente"
   ```

2. **Usar variables de entorno**
   - No guardar `.env` en Git
   - Usar secrets en tu proveedor de hosting (Heroku, Railway, etc.)

3. **Hacer backup de la clave**
   - Guarda la clave en un lugar seguro
   - Si la pierdes, no podrás desencriptar contraseñas existentes

4. **Usar HTTPS**
   - Asegúrate de transmitir contraseñas por HTTPS
   - Nunca por HTTP

5. **Considerar migración futura**
   - En el futuro, considera migrar a bcrypt si es posible
   - Encriptación es más flexible pero menos segura

---

**¡Listo! Tu sistema de contraseñas está actualizado.**

Si tienes problemas, verifica:
1. `.env` tiene `ENCRYPTION_KEY`
2. `npm install` ejecutado sin errores
3. Servidor inicia correctamente
4. Tests pasan

---

**Fecha de actualización:** 2026-05-22
**Versión:** 1.0
