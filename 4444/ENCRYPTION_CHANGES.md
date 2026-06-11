# 🔐 Cambios de Encriptación de Contraseñas

## Resumen de Cambios

Se ha migrado del sistema de **hashing (bcryptjs)** al sistema de **encriptación reversible (crypto)** para las contraseñas de usuario.

### ¿Qué cambió?

**Antes (Hashing - bcryptjs):**
- Las contraseñas se transformaban con `bcrypt.hash()` (irreversible)
- Comparación con `bcrypt.compare()`
- No se podía recuperar la contraseña original

**Ahora (Encriptación - crypto):**
- Las contraseñas se encriptan con AES-256-CBC (reversible)
- Se almacena el IV (Vector de Inicialización) junto con la contraseña encriptada
- Se puede desencriptar y recuperar la contraseña original
- Formato almacenado: `iv_hex:encrypted_hex`

---

## Archivos Modificados

### 1. `.env`
Se agregó una nueva variable de entorno:
```env
ENCRYPTION_KEY="tu_clave_secreta_super_segura_min_32_caracteres_2024"
```
⚠️ **IMPORTANTE:** Cambiar esta clave a un valor seguro y único en producción.

### 2. `backend/index.ts`
- Removido: `import bcrypt from "bcryptjs"`
- Agregado: `import crypto from "crypto"`
- Nuevas funciones:
  - `getEncryptionKey()` - Obtiene la clave de encriptación desde .env
  - `encryptPassword(password)` - Encripta una contraseña
  - `decryptPassword(encryptedPassword)` - Desencripta una contraseña

**Cambios en rutas:**
- **POST /api/auth/register**
  - Antes: `const hashedPassword = await bcrypt.hash(password, 10);`
  - Ahora: `const encryptedPassword = encryptPassword(password);`

- **POST /api/auth/login**
  - Antes: `const passwordMatch = await bcrypt.compare(contrasena, user.CONTRASENA);`
  - Ahora: 
    ```typescript
    const decryptedPassword = decryptPassword(user.CONTRASENA);
    if (decryptedPassword !== contrasena) { ... }
    ```

### 3. `backend/setup-test-users.js`
- Removido: `const bcrypt = require('bcryptjs')`
- Agregado: `const crypto = require('crypto')`
- Agregadas funciones de encriptación equivalentes
- Se encriptan las contraseñas de los usuarios de prueba

### 4. `backend/package.json`
- Removido: `"bcryptjs": "^2.4.3"`
- `crypto` es nativo de Node.js (no requiere instalación)

---

## 🛠️ Instalación y Setup

### 1. Actualizar dependencias
```bash
cd backend
npm install
```

### 2. Cambiar la clave de encriptación
Editar `.env` y reemplazar:
```env
ENCRYPTION_KEY="tu_nueva_clave_secreta_muy_segura_minimo_32_chars"
```

**Requisitos para la clave:**
- Mínimo 32 caracteres
- Caracteres alfanuméricos y especiales
- Única para cada ambiente

### 3. Regenerar usuarios de prueba (opcional)
Si ya tienes contraseñas hasheadas antiguas, regenerar los usuarios:
```bash
node setup-test-users.js
```

**Usuarios de prueba:**
- Admin: `admin@test.com` / `admin123`
- Conductor: `conductor@test.com` / `conductor123`
- Pasajero: `pasajero@test.com` / `pasajero123`

### 4. Reiniciar el servidor
```bash
npm run dev
```

---

## ⚠️ Consideraciones de Seguridad

### Ventajas de Encriptación
✅ Puedes recuperar la contraseña original si es necesario
✅ Permite funcionalidad de "recuperar contraseña" con la contraseña original

### Desventajas de Encriptación vs Hashing
❌ Más vulnerable si la clave de encriptación se compromete
❌ Mayor complejidad computacional
❌ La clave debe ser protegida cuidadosamente
❌ No es el estándar moderno para autenticación

### Recomendaciones
1. **Protege la clave** (`ENCRYPTION_KEY`) como un secreto crítico
2. **No la commits** al repositorio de código
3. **Usa variables de entorno** en producción
4. **Rota la clave regularmente** si es posible
5. **Usa HTTPS/SSL** para transmitir contraseñas
6. **Considera migrar** a hashing (bcrypt) en el futuro si es posible

---

## 🧪 Testing

### Probar Registro
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Test User",
    "correo": "test@example.com",
    "password": "testpass123",
    "confirmPassword": "testpass123"
  }'
```

### Probar Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "correo": "test@example.com",
    "contrasena": "testpass123"
  }'
```

---

## 🔄 Migración de Contraseñas Antiguas

Si tienes usuarios con contraseñas hasheadas (bcrypt), necesitarás:

1. **Opción A:** Solicitar a todos los usuarios que reinicien su contraseña
2. **Opción B:** Exportar contraseñas temporales y hacer que se actualicen al primer login
3. **Opción C:** Mantener compatibilidad dual (complicado)

---

## 📝 Notas de Desarrollo

### Cómo funciona la encriptación
```
Entrada: "miContraseña123"
    ↓
1. Generar IV aleatorio (16 bytes)
2. Crear cipher AES-256-CBC con clave y IV
3. Encriptar usando UTF-8
4. Resultado: "iv_hex:encrypted_hex"
    ↓
Almacenado en BD: "a1b2c3d4e5f6...ef:c9b8a7f6e5d4..."
```

### Desencriptación
```
Entrada BD: "a1b2c3d4e5f6...ef:c9b8a7f6e5d4..."
    ↓
1. Extraer IV y encrypted del formato "iv:encrypted"
2. Crear decipher AES-256-CBC con clave e IV
3. Desencriptar
4. Resultado: "miContraseña123"
```

---

## ❓ Preguntas Frecuentes

**P: ¿Por qué cambiar de bcrypt a encriptación?**
R: Por solicitud explícita de poder recuperar contraseñas originales.

**P: ¿Es más seguro que bcrypt?**
R: No, bcrypt es más seguro. Encriptación es más flexible pero menos segura.

**P: ¿Qué pasa si se compromete la clave?**
R: Todas las contraseñas pueden ser desencriptadas. Por eso es crítico proteger la clave.

**P: ¿Puedo cambiar la clave?**
R: No fácilmente, todas las contraseñas necesitarían re-encriptarse. No cambiar sin una buena razón.

---

**Última actualización:** 2026-05-22
**Estado:** ✅ Implementado
