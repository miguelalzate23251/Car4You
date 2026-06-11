# 📝 Cambios de Código - Comparativa

## 1️⃣ Archivo: `backend/index.ts`

### Cambio 1: Imports

**ANTES:**
```typescript
import express, { Request, Response } from "express";
import cors from "cors";
import bcrypt from "bcryptjs";  // ❌ REMOVIDO
import { query } from "./lib/db";
```

**DESPUÉS:**
```typescript
import express, { Request, Response } from "express";
import cors from "cors";
import crypto from "crypto";  // ✅ NUEVO
import { query } from "./lib/db";
```

---

### Cambio 2: Nuevas Funciones de Encriptación

**AGREGADO DESPUÉS de `transformKeysToLowerCase`:**

```typescript
// ============================================================================
// 🔒 FUNCIONES DE ENCRIPTACIÓN/DESENCRIPTACIÓN
// ============================================================================

/**
 * Obtener la clave de encriptación desde variables de entorno
 */
function getEncryptionKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY || "tu_clave_secreta_super_segura_min_32_caracteres_2024";
  // Usar solo los primeros 32 caracteres para una clave de 256 bits
  return crypto.createHash("sha256").update(key).digest();
}

/**
 * Encriptar una contraseña
 */
function encryptPassword(password: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(16); // Vector de inicialización aleatorio
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);

  let encrypted = cipher.update(password, "utf8", "hex");
  encrypted += cipher.final("hex");

  // Combinar IV + encrypted (IV se necesita para desencriptar)
  return iv.toString("hex") + ":" + encrypted;
}

/**
 * Desencriptar una contraseña
 */
function decryptPassword(encryptedPassword: string): string {
  try {
    const key = getEncryptionKey();
    const [ivHex, encrypted] = encryptedPassword.split(":");

    if (!ivHex || !encrypted) {
      throw new Error("Formato de contraseña encriptada inválido");
    }

    const iv = Buffer.from(ivHex, "hex");
    const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);

    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    console.error("Error desencriptando contraseña:", error);
    throw new Error("No se pudo desencriptar la contraseña");
  }
}
```

---

### Cambio 3: Función de Registro (POST /api/auth/register)

**ANTES:**
```typescript
// Hash de la contraseña
const hashedPassword = await bcrypt.hash(password, 10);  // ❌

// Insertar usuario
await query(
  `INSERT INTO usuarios (nombre, correo, contrasena, id_rol, created_at)
   VALUES (:1, :2, :3, :4, SYSDATE)`,
  [nombre, correo, hashedPassword, 1]
);
```

**DESPUÉS:**
```typescript
// Encriptar la contraseña
const encryptedPassword = encryptPassword(password);  // ✅

// Insertar usuario
await query(
  `INSERT INTO usuarios (nombre, correo, contrasena, id_rol, created_at)
   VALUES (:1, :2, :3, :4, SYSDATE)`,
  [nombre, correo, encryptedPassword, 1]
);
```

---

### Cambio 4: Función de Login (POST /api/auth/login)

**ANTES:**
```typescript
const user = result.rows[0];

// Validar contraseña (Oracle devuelve claves en MAYÚSCULAS)
const passwordMatch = await bcrypt.compare(contrasena, user.CONTRASENA);  // ❌

if (!passwordMatch) {
  return res.status(401).json({
    success: false,
    message: "Credenciales inválidas",
  });
}

// Login exitoso
return res.status(200).json({
  success: true,
  message: "Inicio de sesión exitoso",
  user: {
    id: user.ID,
    nombre: user.NOMBRE,
    correo: user.CORREO,
    rol: user.ROL,
  },
});
```

**DESPUÉS:**
```typescript
const user = result.rows[0];

// Validar contraseña desencriptando y comparando
try {
  const decryptedPassword = decryptPassword(user.CONTRASENA);  // ✅
  if (decryptedPassword !== contrasena) {
    return res.status(401).json({
      success: false,
      message: "Credenciales inválidas",
    });
  }
} catch (decryptError) {
  console.error("Error al validar contraseña:", decryptError);
  return res.status(401).json({
    success: false,
    message: "Credenciales inválidas",
  });
}

// Login exitoso
return res.status(200).json({
  success: true,
  message: "Inicio de sesión exitoso",
  user: {
    id: user.ID,
    nombre: user.NOMBRE,
    correo: user.CORREO,
    rol: user.ROL,
  },
});
```

---

## 2️⃣ Archivo: `backend/setup-test-users.js`

### Cambio 1: Imports

**ANTES:**
```javascript
const oracledb = require('oracledb');
const bcrypt = require('bcryptjs');  // ❌ REMOVIDO

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
```

**DESPUÉS:**
```javascript
const oracledb = require('oracledb');
const crypto = require('crypto');  // ✅ NUEVO

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

// ============================================================================
// 🔒 FUNCIONES DE ENCRIPTACIÓN
// ============================================================================

function getEncryptionKey() {
  const key = process.env.ENCRYPTION_KEY || "tu_clave_secreta_super_segura_min_32_caracteres_2024";
  return crypto.createHash("sha256").update(key).digest();
}

function encryptPassword(password) {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);

  let encrypted = cipher.update(password, "utf8", "hex");
  encrypted += cipher.final("hex");

  return iv.toString("hex") + ":" + encrypted;
}
```

---

### Cambio 2: Hash de Contraseña

**ANTES:**
```javascript
// Hash password
const hashedPassword = await bcrypt.hash(user.password, 10);  // ❌

// Check if user exists
const checkResult = await connection.execute(
  `SELECT id_usuario FROM usuarios WHERE LOWER(correo) = LOWER(:1)`,
  [user.correo]
);

if (checkResult.rows.length > 0) {
  // Update existing user
  await connection.execute(
    `UPDATE usuarios SET nombre = :1, contrasena = :2, id_rol = :3
     WHERE LOWER(correo) = LOWER(:4)`,
    [user.nombre, hashedPassword, user.id_rol, user.correo],
    { autoCommit: true }
  );
} else {
  // Create new user
  await connection.execute(
    `INSERT INTO usuarios (nombre, correo, contrasena, id_rol, created_at)
     VALUES (:1, :2, :3, :4, SYSDATE)`,
    [user.nombre, user.correo, hashedPassword, user.id_rol],
    { autoCommit: true }
  );
}
```

**DESPUÉS:**
```javascript
// Encriptar password
const encryptedPassword = encryptPassword(user.password);  // ✅

// Check if user exists
const checkResult = await connection.execute(
  `SELECT id_usuario FROM usuarios WHERE LOWER(correo) = LOWER(:1)`,
  [user.correo]
);

if (checkResult.rows.length > 0) {
  // Update existing user
  await connection.execute(
    `UPDATE usuarios SET nombre = :1, contrasena = :2, id_rol = :3
     WHERE LOWER(correo) = LOWER(:4)`,
    [user.nombre, encryptedPassword, user.id_rol, user.correo],
    { autoCommit: true }
  );
} else {
  // Create new user
  await connection.execute(
    `INSERT INTO usuarios (nombre, correo, contrasena, id_rol, created_at)
     VALUES (:1, :2, :3, :4, SYSDATE)`,
    [user.nombre, user.correo, encryptedPassword, user.id_rol],
    { autoCommit: true }
  );
}
```

---

## 3️⃣ Archivo: `backend/package.json`

**ANTES:**
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "oracledb": "^6.3.0",
    "bcryptjs": "^2.4.3",
    "dotenv": "^16.0.3"
  }
}
```

**DESPUÉS:**
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "oracledb": "^6.3.0",
    "dotenv": "^16.0.3"
  }
}
```
*(bcryptjs removido)*

---

## 4️⃣ Archivo: `.env`

**ANTES:**
```env
DB_USER="C##PPI"
DB_PASSWORD="1023"
DB_CONNECTION_STRING="localhost:1521/xe"
BACKEND_PORT="3001"
NODE_ENV="development"
FRONTEND_URL="http://localhost:3000"
DEBUG="true"
```

**DESPUÉS:**
```env
DB_USER="C##PPI"
DB_PASSWORD="1023"
DB_CONNECTION_STRING="localhost:1521/xe"
BACKEND_PORT="3001"
NODE_ENV="development"
FRONTEND_URL="http://localhost:3000"
DEBUG="true"
ENCRYPTION_KEY="tu_clave_secreta_super_segura_min_32_caracteres_2024"
```

---

## 📊 Resumen Estadístico

| Métrica | Valor |
|---------|-------|
| Funciones agregadas | 3 nuevas |
| Funciones removidas | 2 removidas (bcrypt) |
| Dependencias removidas | 1 (bcryptjs) |
| Líneas de código agregadas | ~70 |
| Archivos modificados | 4 |
| Variables de entorno agregadas | 1 |

---

## ✅ Verificación de Cambios

- [x] bcryptjs removido de imports
- [x] crypto agregado como import
- [x] Funciones de encriptación/desencriptación creadas
- [x] Función de registro actualizada
- [x] Función de login actualizada
- [x] Setup de usuarios actualizado
- [x] package.json actualizado
- [x] .env actualizado

---

**Última actualización:** 2026-05-22
