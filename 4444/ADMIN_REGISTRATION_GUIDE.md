# 🔐 Guía para Registrarse como Administrador

**Fecha:** 2026-05-23  
**Versión:** 1.0.0

---

## 3 Formas de Registrarse como Administrador

### **Opción 1: Script de Setup (RECOMENDADO - Desarrollo)**

**¿Para quién?** Desarrolladores, ambiente local, testing

#### Paso 1: Ejecutar el script
```bash
# En la carpeta backend
cd backend
node setup-test-users.js
```

#### Paso 2: Las credenciales que recibirás
```
🔓 ADMIN
  Correo:     admin@test.com
  Contraseña: admin123
```

#### Paso 3: Iniciar sesión
- Ingresa a `http://localhost:3000/login`
- Email: `admin@test.com`
- Contraseña: `admin123`
- ✅ Serás redirigido a `/dashboard/admin`

**Ventajas:**
- ✅ Rápido y fácil
- ✅ Crea usuario de prueba completo
- ✅ También crea usuarios conductor y pasajero

**Desventajas:**
- ❌ Solo para desarrollo
- ❌ Requiere acceso a backend

---

### **Opción 2: Crear Admin a Través de BD Directamente (DESARROLLO)**

**¿Para quién?** Administradores de base de datos, SQL expertise

#### Paso 1: Conectar a Oracle Database
```sql
-- Conexión a Oracle
sqlplus username/password@database
```

#### Paso 2: Ejecutar comando para crear admin
```sql
-- Primero, verifica la tabla de roles
SELECT * FROM roles;

-- Encriptar la contraseña (usa el mismo algoritmo del backend)
-- Para simplificar, usa el script de setup-test-users.js

-- Inserta un nuevo usuario con rol 3 (ADMIN)
INSERT INTO usuarios (nombre, correo, contrasena, id_rol, created_at)
VALUES (
  'Tu Nombre',
  'tu@email.com',
  'contrasena_encriptada_aqui',  -- Ver paso 3
  3,  -- id_rol para ADMIN
  SYSDATE
);

COMMIT;
```

#### Paso 3: Encriptar la contraseña
Usa Node.js para encriptar:

```javascript
// Guardar como encrypt-password.js
const crypto = require('crypto');

function encryptPassword(password) {
  const key = crypto.createHash("sha256")
    .update("tu_clave_secreta_super_segura_min_32_caracteres_2024")
    .digest();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);

  let encrypted = cipher.update(password, "utf8", "hex");
  encrypted += cipher.final("hex");

  return iv.toString("hex") + ":" + encrypted;
}

console.log(encryptPassword("tu_contraseña"));
```

Ejecutar:
```bash
node encrypt-password.js
# Output: iv:encrypted
```

Copiar el resultado en la consulta SQL.

**Ventajas:**
- ✅ Control total
- ✅ Puedes especificar los datos exactos

**Desventajas:**
- ❌ Más complejo
- ❌ Requiere manejo manual de encriptación
- ❌ Riesgo de error

---

### **Opción 3: Formulario de Registro Admin (PRODUCCIÓN) 🆕**

**¿Para quién?** Producción, sin acceso a backend, creación de nuevos admins

Esta es la solución más segura para producción.

#### Paso 1: Crear nuevo formulario

Crear archivo: `frontend/app/admin-register/page.tsx`

```tsx
"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Lock, Mail } from "lucide-react";
import Link from "next/link";
import PremiumButton from "@/components/PremiumButton";

export default function AdminRegisterPage() {
  const [formData, setFormData] = useState({
    nombre: "",
    correo: "",
    password: "",
    confirmPassword: "",
    adminKey: "", // Clave de administrador
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      // Validar contraseñas
      if (formData.password !== formData.confirmPassword) {
        setError("Las contraseñas no coinciden");
        setLoading(false);
        return;
      }

      const response = await fetch("/api/auth/register-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: formData.nombre,
          correo: formData.correo,
          password: formData.password,
          adminKey: formData.adminKey,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        setError(data.message || "Error al registrar admin");
        return;
      }

      setSuccess("¡Admin registrado exitosamente!");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
    } catch (err) {
      setError("Error en el servidor");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--bg)] to-[var(--bg-secondary)] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="rounded-2xl bg-[var(--bg-secondary)] border border-[var(--accent-500)]/30 p-8 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Lock className="h-12 w-12 text-[var(--accent-400)]" />
            </div>
            <h1 className="text-3xl font-bold text-[var(--text)] mb-2">
              Registro de Administrador
            </h1>
            <p className="text-[var(--text-secondary)] text-sm">
              Crea una cuenta de administrador con la clave especial
            </p>
          </div>

          {/* Messages */}
          {error && (
            <div className="mb-6 flex items-start gap-3 rounded-lg border border-[var(--danger)]/30 bg-[var(--danger)]/10 p-4">
              <AlertCircle className="h-5 w-5 text-[var(--danger)] mt-0.5 flex-shrink-0" />
              <p className="text-sm text-[var(--danger)]">{error}</p>
            </div>
          )}
          {success && (
            <div className="mb-6 flex items-start gap-3 rounded-lg border border-[var(--success)]/30 bg-[var(--success)]/10 p-4">
              <CheckCircle2 className="h-5 w-5 text-[var(--success)] mt-0.5 flex-shrink-0" />
              <p className="text-sm text-[var(--success)]">{success}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nombre */}
            <div>
              <label className="block text-sm font-semibold text-[var(--text)] mb-2">
                Nombre Completo *
              </label>
              <input
                type="text"
                required
                value={formData.nombre}
                onChange={(e) =>
                  setFormData({ ...formData, nombre: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-tertiary)] text-[var(--text)] placeholder-[var(--text-subtle)] focus:border-[var(--accent-500)] focus:ring-2 focus:ring-[var(--accent-500)]/30"
                placeholder="Tu nombre completo"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-[var(--text)] mb-2">
                Correo Electrónico *
              </label>
              <input
                type="email"
                required
                value={formData.correo}
                onChange={(e) =>
                  setFormData({ ...formData, correo: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-tertiary)] text-[var(--text)] placeholder-[var(--text-subtle)] focus:border-[var(--accent-500)] focus:ring-2 focus:ring-[var(--accent-500)]/30"
                placeholder="admin@tuempresa.com"
              />
            </div>

            {/* Contraseña */}
            <div>
              <label className="block text-sm font-semibold text-[var(--text)] mb-2">
                Contraseña *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-tertiary)] text-[var(--text)] placeholder-[var(--text-subtle)] focus:border-[var(--accent-500)] focus:ring-2 focus:ring-[var(--accent-500)]/30"
                placeholder="Mínimo 8 caracteres"
              />
            </div>

            {/* Confirmar Contraseña */}
            <div>
              <label className="block text-sm font-semibold text-[var(--text)] mb-2">
                Confirmar Contraseña *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-tertiary)] text-[var(--text)] placeholder-[var(--text-subtle)] focus:border-[var(--accent-500)] focus:ring-2 focus:ring-[var(--accent-500)]/30"
                placeholder="Repite tu contraseña"
              />
            </div>

            {/* Admin Key */}
            <div className="bg-[var(--accent-600)]/10 border border-[var(--accent-500)]/30 rounded-lg p-4 mb-4">
              <label className="block text-sm font-semibold text-[var(--text)] mb-2">
                Clave de Administrador * ⚠️
              </label>
              <input
                type="password"
                required
                value={formData.adminKey}
                onChange={(e) =>
                  setFormData({ ...formData, adminKey: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-lg border border-[var(--accent-500)]/30 bg-[var(--bg-tertiary)] text-[var(--text)] placeholder-[var(--text-subtle)] focus:border-[var(--accent-500)] focus:ring-2 focus:ring-[var(--accent-500)]/30"
                placeholder="Ingresa la clave especial"
              />
              <p className="text-xs text-[var(--text-secondary)] mt-2">
                🔒 Esta clave es requerida para registrar un administrador
              </p>
            </div>

            {/* Submit Button */}
            <PremiumButton
              type="submit"
              disabled={loading}
              loading={loading}
              variant="primary"
            >
              {loading ? "Registrando..." : "Registrar como Admin"}
            </PremiumButton>
          </form>

          {/* Footer */}
          <p className="mt-6 text-center text-sm text-[var(--text-subtle)]">
            ¿Ya eres admin?{" "}
            <Link href="/login" className="font-bold text-[var(--accent-500)] hover:text-[var(--accent-400)]">
              Inicia sesión aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
```

#### Paso 2: Crear endpoint de backend

Crear: `backend/routes/auth.js` (o actualizar si existe)

```javascript
// Endpoint para registrar admin
app.post('/api/auth/register-admin', async (req, res) => {
  const { nombre, correo, password, adminKey } = req.body;

  // Validar clave de admin (guárdala en variables de entorno)
  const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || "TuClaveAdminSecretaAqui2024";

  if (adminKey !== ADMIN_SECRET_KEY) {
    return res.status(403).json({
      success: false,
      message: "Clave de administrador inválida"
    });
  }

  try {
    // Encriptar contraseña
    const encryptedPassword = encryptPassword(password);

    // Verificar que el correo no exista
    const existingUser = await checkUserExists(correo);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Este correo ya está registrado"
      });
    }

    // Crear usuario con rol ADMIN (id_rol = 3)
    const result = await connection.execute(
      `INSERT INTO usuarios (nombre, correo, contrasena, id_rol, created_at)
       VALUES (:1, :2, :3, :4, SYSDATE)`,
      [nombre, correo, encryptedPassword, 3], // 3 = ADMIN
      { autoCommit: true }
    );

    res.json({
      success: true,
      message: "Admin registrado exitosamente",
      user: { nombre, correo }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al registrar admin"
    });
  }
});
```

#### Paso 3: Configurar clave en .env

```env
# .env (backend)
ADMIN_SECRET_KEY=TuClaveAdminSecretaAqui2024
```

#### Paso 4: Acceder al formulario

Visita: `http://localhost:3000/admin-register`

**Ventajas:**
- ✅ Seguro para producción
- ✅ No requiere acceso a backend
- ✅ Validación de clave secreta
- ✅ Interfaz amigable

**Desventajas:**
- ❌ Requiere código adicional
- ⏳ Más tiempo de implementación

---

## 📊 Tabla Comparativa

| Método | Dificultad | Seguridad | Prod-Ready | Tiempo |
|--------|-----------|-----------|-----------|--------|
| **Script Node** | ⭐ Fácil | ⭐⭐⭐⭐ | ❌ No | 5 min |
| **SQL Directo** | ⭐⭐⭐ Difícil | ⭐⭐ Baja | ❌ No | 15 min |
| **Formulario** | ⭐⭐ Medio | ⭐⭐⭐⭐⭐ | ✅ Sí | 30 min |

---

## 🔐 Seguridad: Mejores Prácticas

### Si usas la Opción 3 (Formulario):

1. **Nunca expongas la clave en el código:**
   ```env
   # ✅ Correcto
   ADMIN_SECRET_KEY=MiClaveSeguraRealmenteLarga2024

   # ❌ Incorrecto
   const KEY = "admin123"; // En el código
   ```

2. **Valida siempre la clave en backend:**
   ```javascript
   if (adminKey !== process.env.ADMIN_SECRET_KEY) {
     return res.status(403).json({ success: false });
   }
   ```

3. **Usa HTTPS en producción**

4. **Rate limiting en el endpoint:**
   ```javascript
   // Limitar intentos fallidos
   const rateLimit = require("express-rate-limit");
   const adminLimiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutos
     max: 5 // 5 intentos máximo
   });

   app.post('/api/auth/register-admin', adminLimiter, ...);
   ```

---

## 🚀 Mi Recomendación

**Para Desarrollo:** Usa **Opción 1** (Script)
- Rápido, fácil, sin complicaciones

**Para Producción:** Usa **Opción 3** (Formulario)
- Seguro, sin acceso a backend, escalable

---

## 📋 Resumen Rápido

```bash
# Opción 1: Script (Lo más fácil)
cd backend
node setup-test-users.js
# Login: admin@test.com / admin123

# Opción 3: Formulario (Lo más seguro)
# 1. Crear endpoint /api/auth/register-admin
# 2. Crear página /admin-register
# 3. Configurar ADMIN_SECRET_KEY en .env
# 4. Visitar http://localhost:3000/admin-register
```

---

**Versión:** 1.0.0  
**Última actualización:** 2026-05-23  
**¿Preguntas?** Revisar esta guía o contactar al equipo técnico
