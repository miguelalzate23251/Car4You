# 🔴 AUDITORÍA DE ERRORES - PROYECTO CAR4YOU

**Fecha:** 2026-05-23  
**Estado:** ⚠️ CRÍTICO - Se encontraron 12+ errores graves

---

## 📋 TABLA DE CONTENIDOS

1. [Errores Críticos de Seguridad](#errores-críticos-de-seguridad)
2. [Errores de Arquitectura](#errores-de-arquitectura)
3. [Errores de Lógica](#errores-de-lógica)
4. [Errores de Configuración](#errores-de-configuración)
5. [Errores Menores](#errores-menores)
6. [Plan de Corrección](#plan-de-corrección)

---

## 🔴 ERRORES CRÍTICOS DE SEGURIDAD

### 1. ❌ CREDENCIALES HARDCODEADAS EN CÓDIGO (CRÍTICO)

**Archivos afectados:**
- `backend/index.ts` (líneas 10-12)
- `backend/lib/db.ts` (líneas 30-32)

**Problema:**
```typescript
// ❌ MALO - Valores hardcodeados
process.env.DB_USER = process.env.DB_USER || "C##PPI";
process.env.DB_PASSWORD = process.env.DB_PASSWORD || "1023";
process.env.DB_CONNECTION_STRING = process.env.DB_CONNECTION_STRING || "localhost:1521/xe";
```

**Riesgo:** 
- Exposición de credenciales de base de datos
- Si el repositorio se hace público, cualquiera puede acceder a la BD
- Vulnerable a ataques de fuerza bruta

**Solución:**
```typescript
// ✅ CORRECTO - Require .env variables en producción
if (process.env.NODE_ENV === "production") {
  if (!process.env.DB_USER || !process.env.DB_PASSWORD || !process.env.DB_CONNECTION_STRING) {
    throw new Error("CRITICAL: Missing required database credentials");
  }
}
// Sin valores por defecto en producción
const dbUser = process.env.DB_USER;
const dbPassword = process.env.DB_PASSWORD;
const dbConnectionString = process.env.DB_CONNECTION_STRING;
```

**Acciones:**
- [ ] Remover credenciales del código
- [ ] Crear archivo `.env.example` con variables vacías
- [ ] Asegurar `.env` está en `.gitignore`
- [ ] Rotar credenciales de BD (cambiar contraseña de C##PPI)

---

### 2. ❌ CLAVE DE ENCRIPTACIÓN HARDCODEADA (CRÍTICO)

**Archivos afectados:**
- `backend/index.ts` (línea 58)

**Problema:**
```typescript
// ❌ MALO - Clave hardcodeada en código
const key = process.env.ENCRYPTION_KEY || "tu_clave_secreta_super_segura_min_32_caracteres_2024";
```

**Riesgo:**
- Si alguien obtiene el código, obtiene la clave
- Todas las contraseñas almacenadas pueden desencriptarse
- Viola principios de seguridad básicos

**Solución:**
```typescript
// ✅ CORRECTO
function getEncryptionKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("CRITICAL: ENCRYPTION_KEY must be set in production");
    }
    // En desarrollo, generar una clave aleatoria cada vez
    return crypto.randomBytes(32);
  }
  return crypto.createHash("sha256").update(key).digest();
}
```

**Acciones:**
- [ ] Generar ENCRYPTION_KEY segura (32 caracteres aleatorios)
- [ ] Guardar solo en `.env` (no en código)
- [ ] Implementar rotación de claves

---

### 3. ❌ ENCRIPTACIÓN INCORRECTA DE CONTRASEÑAS (CRÍTICO)

**Archivos afectados:**
- `backend/index.ts` (líneas 66-100)

**Problema:**
```typescript
// ❌ MALO - Usar encriptación simétrica para contraseñas
function encryptPassword(password: string): string {
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  // ... produce contraseña encriptable
}

function decryptPassword(encryptedPassword: string): string {
  // ... desencripta contraseña en cada login
}
```

**Riesgo:**
- Las contraseñas se encriptan (reversible) en lugar de hashearse (irreversible)
- Si la clave de encriptación se compromete, todas las contraseñas se exponen
- Las contraseñas se desencriptan en memoria en cada login
- Viola estándares OWASP

**Solución:**
```typescript
// ✅ CORRECTO - Usar bcrypt para hash irreversible
import bcrypt from "bcryptjs";

async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

**Cambios necesarios en BD:**
- Migrar contraseñas existentes a bcrypt hash
- Actualizar columna CONTRASENA para almacenar bcrypt hash
- Actualizar lógica de login para usar `verifyPassword`

**Acciones:**
- [ ] Instalar bcryptjs en backend
- [ ] Reemplazar encryptPassword/decryptPassword con bcrypt
- [ ] Crear migration para convertir contraseñas existentes
- [ ] Actualizar POST /api/auth/register
- [ ] Actualizar POST /api/auth/login

---

### 4. ❌ DEPENDENCIAS INNECESARIAS EN FRONTEND (SEGURIDAD)

**Archivos afectados:**
- `frontend/package.json`

**Problema:**
```json
{
  "dependencies": {
    "bcryptjs": "^3.0.3",        // ❌ No debería estar aquí
    "oracledb": "^6.3.0",        // ❌ No debería estar aquí
    ...
  }
}
```

**Riesgo:**
- bcryptjs se envía al cliente (exposición innecesaria)
- oracledb se envía al cliente (potencial acceso directo a BD)
- Aumenta el tamaño del bundle del frontend
- Expone lógica de seguridad en el cliente

**Solución:**
```json
{
  "dependencies": {
    "lucide-react": "^1.16.0",
    "next": "16.2.6",
    "react": "19.2.4",
    "react-dom": "19.2.4"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/react": "^19",
    ...
  }
}
```

**Acciones:**
- [ ] Remover bcryptjs de frontend
- [ ] Remover oracledb de frontend
- [ ] Ejecutar `npm install` para actualizar lock file
- [ ] Verificar que no hay imports de estas librerías en frontend

---

### 5. ❌ LOGGING DE DATOS SENSIBLES (SEGURIDAD)

**Archivos afectados:**
- `backend/index.ts` (líneas 17-19)

**Problema:**
```typescript
// ❌ MALO - Loguear información sensible
console.log(`🔐 DB_USER: ${process.env.DB_USER}`);
console.log(`🔐 DB_PASSWORD: ${process.env.DB_PASSWORD ? "✅ Establecido" : "❌ NO ESTABLECIDO"}`);
console.log(`🔐 DB_CONNECTION_STRING: ${process.env.DB_CONNECTION_STRING}`);
```

**Riesgo:**
- Los logs pueden ser capturados por servicios de monitoreo
- Los logs pueden exponerse en errores
- Usuario, conexión y contraseña expuestos

**Solución:**
```typescript
// ✅ CORRECTO - Solo loguear que está configurado
if (process.env.NODE_ENV === "development") {
  console.log("✅ Database configuration loaded");
  console.log(`✅ Connection string host: ${process.env.DB_CONNECTION_STRING?.split(':')[0]}`);
} else {
  // No loguear nada en producción
}
```

**Acciones:**
- [ ] Remover logs de credenciales
- [ ] Auditar todo el código en busca de console.log() de datos sensibles
- [ ] Implementar logger profesional (winston, pino)

---

## 🟠 ERRORES DE ARQUITECTURA

### 6. ❌ FALTA DE VALIDACIÓN SQL INJECTION

**Archivos afectados:**
- `backend/index.ts` (múltiples endpoints)

**Problema:**
```typescript
// En algunos casos se pueden inyectar valores sin validar
const result = await query(
  `SELECT * FROM usuarios WHERE id = :1`,
  [userId]  // ¿Validado?
);
```

**Riesgo:**
- SQL Injection si el userId no se valida

**Solución:**
```typescript
// Validar SIEMPRE antes de usar en queries
function validateUserId(userId: unknown): number {
  const parsed = parseInt(String(userId), 10);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error("Invalid user ID");
  }
  return parsed;
}

app.get("/api/usuarios/:id", (req, res) => {
  const userId = validateUserId(req.params.id);
  // ... usar userId validado
});
```

**Acciones:**
- [ ] Agregar validación a todos los parametros de ruta
- [ ] Usar middleware de validación (express-validator)
- [ ] Validar tipos de datos

---

### 7. ❌ FALTA DE AUTENTICACIÓN EN ENDPOINTS (CRÍTICO)

**Archivos afectados:**
- `backend/index.ts` (todos los endpoints)

**Problema:**
```typescript
// ❌ MALO - Sin verificación de autenticación
app.get("/api/usuarios/:userId/vehiculos", async (req, res) => {
  const userId = req.params.userId;
  // Cualquiera puede acceder a cualquier userId
  const result = await query(...);
});

// ❌ MALO - Sin verificación de autorización
app.put("/api/usuarios/:userId/perfil", async (req, res) => {
  // Cualquiera puede actualizar cualquier perfil
});
```

**Riesgo:**
- Acceso no autorizado a datos de otros usuarios
- Violación de privacidad (GDPR/LGPD)
- Modificación no autorizada de perfiles

**Solución:**
```typescript
// ✅ CORRECTO - Middleware de autenticación
function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const sessionCookie = req.headers.cookie
    ?.split('; ')
    .find(row => row.startsWith('session='))
    ?.substring('session='.length);

  if (!sessionCookie) {
    return res.status(401).json({ success: false, message: "Not authenticated" });
  }

  try {
    const session = JSON.parse(decodeURIComponent(sessionCookie));
    req.session = session;
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid session" });
  }
}

// ✅ CORRECTO - Verificar autorización
app.put("/api/usuarios/:userId/perfil", authMiddleware, async (req, res) => {
  if (req.session?.userId !== parseInt(req.params.userId)) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }
  // ... actualizar perfil
});
```

**Acciones:**
- [ ] Crear middleware de autenticación
- [ ] Aplicar a todos los endpoints protegidos
- [ ] Validar que userId en ruta = userId en sesión
- [ ] Implementar roles y permisos

---

### 8. ❌ MANEJO DE ERRORES INSUFICIENTE

**Archivos afectados:**
- `backend/index.ts` (toda la aplicación)

**Problema:**
```typescript
// ❌ MALO - Error muy genérico
catch (error) {
  console.error("Error:", error);
  return res.status(500).json({
    success: false,
    message: "Error en el servidor",
    error: error instanceof Error ? error.message : "Unknown error",  // ❌ Exponiendo detalles
  });
}
```

**Riesgo:**
- Stack traces exponidos en respuestas
- Información de implementación revelada
- Facilita ataques dirigidos

**Solución:**
```typescript
// ✅ CORRECTO - Errores seguros
catch (error) {
  console.error("Error:", error);
  
  // En producción, nunca exponer detalles
  const isDev = process.env.NODE_ENV === "development";
  const message = isDev && error instanceof Error ? error.message : "Internal server error";
  
  return res.status(500).json({
    success: false,
    message: message,
    ...(isDev && { error: error instanceof Error ? error.message : String(error) }),
  });
}
```

**Acciones:**
- [ ] Auditar todos los try-catch
- [ ] Nunca exponer stack traces en producción
- [ ] Loguear errores internamente
- [ ] Devolver mensajes genéricos al cliente

---

## 🟡 ERRORES DE LÓGICA

### 9. ❌ FALTA DE VALIDACIÓN DE ENTRADA EN ENDPOINTS

**Archivos afectados:**
- `backend/index.ts` (POST /api/auth/register)
- `backend/index.ts` (POST /api/usuarios/:userId/vehiculos)

**Problema:**
```typescript
// ❌ MALO - Validación mínima
if (!nombre || !correo || !password) {
  return res.status(400).json({ message: "Missing fields" });
}

// Pero no valida:
// - Correo válido
// - Contraseña fuerte
// - Formato de datos
// - Longitud máxima
```

**Solución:**
```typescript
// ✅ CORRECTO - Validación completa
import { body, param, validationResult } from "express-validator";

app.post("/api/auth/register",
  body("correo").isEmail().normalizeEmail(),
  body("password").isLength({ min: 8 }).matches(/[A-Z]/).matches(/[0-9]/),
  body("nombre").trim().isLength({ min: 2, max: 100 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    // ... continuar
  }
);
```

**Acciones:**
- [ ] Instalar express-validator
- [ ] Crear esquemas de validación para cada endpoint
- [ ] Validar tipos de datos
- [ ] Validar longitudes
- [ ] Validar formatos (email, URL, etc.)

---

### 10. ❌ FALTA DE LÍMITE DE RATE LIMITING

**Archivos afectados:**
- `backend/index.ts` (toda la aplicación)

**Problema:**
- Sin limitación de intentos de login
- Sin limitación de creación de usuarios
- Vulnerable a fuerza bruta
- Vulnerable a DDoS

**Solución:**
```typescript
// ✅ CORRECTO
import rateLimit from "express-rate-limit";

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // 5 intentos por IP
  message: "Demasiados intentos de login",
  standardHeaders: true,
  legacyHeaders: false,
});

app.post("/api/auth/login", loginLimiter, async (req, res) => {
  // ...
});
```

**Acciones:**
- [ ] Instalar express-rate-limit
- [ ] Aplicar rate limiting a endpoints críticos
- [ ] Configurar límites apropiados

---

### 11. ❌ RESPONSES INCONSISTENTES

**Archivos afectados:**
- `backend/index.ts` (múltiples endpoints)

**Problema:**
```typescript
// Algunos endpoints retornan:
{ success: true, user: {...} }

// Otros retornan:
{ success: true, message: "...", user: {...} }

// Otros retornan:
{ id: 1, nombre: "..." }

// Inconsistencia en estructura
```

**Solución:**
```typescript
// ✅ CORRECTO - Estructura consistente
type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    code: string;
    details?: unknown;
  };
};

// Usar en todos los endpoints
res.status(200).json<ApiResponse<User>>({
  success: true,
  message: "Login successful",
  data: { id: 1, nombre: "..." }
});
```

**Acciones:**
- [ ] Definir estructura de respuesta estándar
- [ ] Crear middleware wrapper para responses
- [ ] Actualizar todos los endpoints

---

## 🟡 ERRORES DE CONFIGURACIÓN

### 12. ❌ FALTA DE ARCHIVO .env.example

**Archivos afectados:**
- Raíz del proyecto (no existe)

**Problema:**
- No hay documentación de qué variables de entorno son necesarias
- Nuevo desarrollador no sabe qué configurar

**Solución:**
```bash
# .env.example
# Database
DB_USER=
DB_PASSWORD=
DB_CONNECTION_STRING=

# Encryption
ENCRYPTION_KEY=

# Backend
BACKEND_PORT=3001
NODE_ENV=development

# Frontend
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

**Acciones:**
- [ ] Crear `.env.example` con variables vacías
- [ ] Documentar cada variable
- [ ] Agregar instrucciones de setup

---

### 13. ❌ CORS NO VALIDADO EN PRODUCCIÓN

**Archivos afectados:**
- `backend/index.ts` (línea 104)

**Problema:**
```typescript
// ❌ PROBLEMA - Se permite cualquier origen en desarrollo
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
// Si FRONTEND_URL no se configura, permite localhost
```

**Solución:**
```typescript
// ✅ CORRECTO
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];

if (process.env.NODE_ENV === "production" && allowedOrigins.length === 0) {
  throw new Error("ALLOWED_ORIGINS must be set in production");
}

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));
```

**Acciones:**
- [ ] Configurar ALLOWED_ORIGINS en .env
- [ ] Validar en producción

---

## 🟢 ERRORES MENORES

### 14. ⚠️ Variables sin usar

**Problema:**
- `MARCAS_COLOMBIA`, `CAPACIDADES`, `TIPOS_VEHICULO` en CambioRolForm.tsx fueron removidos (✅ CORRECTO)

**Estado:** ✅ RESUELTO

---

### 15. ⚠️ Tipos TypeScript incompletos

**Archivos afectados:**
- `backend/lib/types.ts` - Tipos muy básicos

**Problema:**
```typescript
export type User = {
  id: string;  // ¿string o number?
  nombre: string;
  correo: string;
  rol: UserRole;
};
// Falta: telefono, ciudad, documento, etc.
```

**Solución:**
- Actualizar tipos para reflejar estructura de BD actual
- Validar consistency entre tipos y BD

**Acciones:**
- [ ] Actualizar tipos para todas las entidades
- [ ] Validar tipos en todos los endpoints

---

### 16. ⚠️ Pool de conexiones no se cierra correctamente

**Archivos afectados:**
- `backend/lib/db.ts`

**Problema:**
- No hay endpoint para cerrar aplicación gracefully
- Pool puede quedar abierto

**Solución:**
```typescript
// En backend/index.ts
process.on("SIGTERM", async () => {
  console.log("SIGTERM received. Closing connections...");
  await closePool();
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("SIGINT received. Closing connections...");
  await closePool();
  process.exit(0);
});
```

**Acciones:**
- [ ] Agregar handlers de shutdown
- [ ] Cerrar connections gracefully

---

---

## 📋 PLAN DE CORRECCIÓN

### FASE 1: CRÍTICA (Esta semana)

- [ ] Remover credenciales del código
- [ ] Remover clave de encriptación del código
- [ ] Cambiar encriptación a bcrypt
- [ ] Remover bcryptjs y oracledb de frontend
- [ ] Remover logging de datos sensibles
- [ ] Agregar middleware de autenticación

### FASE 2: IMPORTANTE (Próxima semana)

- [ ] Agregar validación de entrada
- [ ] Implementar rate limiting
- [ ] Estandarizar responses
- [ ] Agregar .env.example
- [ ] Auditar manejo de errores
- [ ] Validar tipos TypeScript

### FASE 3: OPTIMIZACIÓN (Semanas siguientes)

- [ ] Implementar logging profesional
- [ ] Tests de seguridad
- [ ] Documentación de API
- [ ] Implementar API versioning

---

## 🔍 RESUMEN

| Categoría | Cantidad | Severidad |
|-----------|----------|-----------|
| Críticos | 5 | 🔴 |
| Importantes | 5 | 🟠 |
| Menores | 6 | 🟡 |
| **TOTAL** | **16** | - |

**Recomendación:** No desplegar a producción sin resolver los 5 errores críticos.

---

## ✅ CHECKLIST DE CORRECCIÓN

- [ ] Fase 1 completa
- [ ] Tests pasando
- [ ] Security audit realizado
- [ ] Code review completado
- [ ] Documentación actualizada
- [ ] .env.example creado
- [ ] Credenciales rotadas
- [ ] Ready for production deployment
