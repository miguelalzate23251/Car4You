# 📋 INSTRUCCIONES DE OPTIMIZACIÓN - PROYECTO CAR4YOU

**Estado:** En proceso  
**Última actualización:** 2026-05-23

---

## ✅ CAMBIOS YA REALIZADOS

### 1. **Variables de Entorno**
- ✅ Creados archivos `.env.example` para backend y frontend
- ✅ Removidas credenciales hardcodeadas del código
- ✅ Implementada validación en producción

**Archivos afectados:**
- `backend/.env.example` - Creado
- `frontend/.env.example` - Creado
- `backend/index.ts` - Actualizado
- `backend/lib/db.ts` - Actualizado

### 2. **Dependencias Frontend**
- ✅ Removido `bcryptjs` del frontend (no debe estar en cliente)
- ✅ Removido `oracledb` del frontend (acceso a BD solo del backend)
- ✅ Removidos tipos de TypeScript asociados

**Archivos afectados:**
- `frontend/package.json` - Actualizado

### 3. **Middleware y Validadores**
- ✅ Creado `backend/lib/middleware.ts` - Autenticación y autorización
- ✅ Creado `backend/lib/validators.ts` - Validación de entrada

**Nuevos archivos:**
- `backend/lib/middleware.ts`
- `backend/lib/validators.ts`

---

## 🔧 PRÓXIMOS PASOS (PASO A PASO)

### PASO 1: Actualizar CORS (5 minutos)

**Archivo:** `backend/index.ts` (línea ~133)

**Cambiar de:**
```typescript
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
```

**A:**
```typescript
// Parsear allowed origins desde variable de entorno
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);
```

---

### PASO 2: Agregar Imports de Middleware (2 minutos)

**Archivo:** `backend/index.ts` (línea ~21, después de otros imports)

**Agregar:**
```typescript
import {
  authMiddleware,
  authorizationMiddleware,
  adminMiddleware,
  asyncHandler,
  type AuthenticatedRequest,
  type ApiResponse,
} from "./lib/middleware";
import {
  validateEmail,
  validatePassword,
  validateName,
  validateUserId,
  validateVehicleData,
  validateProfileData,
} from "./lib/validators";
```

---

### PASO 3: Actualizar Endpoint POST /api/auth/register (10 minutos)

**Archivo:** `backend/index.ts` (búscar `POST /api/auth/register`)

**Cambiar de:**
```typescript
app.post("/api/auth/register", async (req: Request, res: Response) => {
  try {
    const { nombre, correo, password, confirmPassword } = req.body;

    // Validar campos
    if (!nombre || !correo || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Todos los campos son requeridos",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Las contraseñas no coinciden",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "La contraseña debe tener al menos 6 caracteres",
      });
    }
    // ... resto del código
```

**A:**
```typescript
app.post("/api/auth/register", 
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { nombre, correo, password, confirmPassword } = req.body;

    // Validar todos los campos
    const errors = [];

    const nameValidation = validateName(nombre);
    if (!nameValidation.valid) {
      errors.push({ field: "nombre", message: nameValidation.error });
    }

    const emailValidation = validateEmail(correo);
    if (!emailValidation.valid) {
      errors.push({ field: "correo", message: emailValidation.error });
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      errors.push({ field: "password", message: passwordValidation.error });
    }

    if (password !== confirmPassword) {
      errors.push({
        field: "confirmPassword",
        message: "Las contraseñas no coinciden",
      });
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        error: { code: "VALIDATION_ERROR", details: errors },
      } as ApiResponse);
    }

    // Verificar si el email ya existe
    const existingUser = await query(
      "SELECT correo FROM usuarios WHERE LOWER(correo) = LOWER(:1)",
      [correo]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "El correo ya está registrado",
        error: { code: "EMAIL_ALREADY_EXISTS" },
      } as ApiResponse);
    }

    // Encriptar la contraseña
    const encryptedPassword = encryptPassword(password);

    // Insertar usuario
    await query(
      `INSERT INTO usuarios (nombre, correo, contrasena, id_rol, created_at)
       VALUES (:1, :2, :3, :4, SYSDATE)`,
      [nombre, correo, encryptedPassword, 1] // 1 = PASAJERO
    );

    // Obtener usuario creado
    const newUserResult = await query(
      "SELECT id_usuario, nombre, correo, id_rol FROM usuarios WHERE LOWER(correo) = LOWER(:1)",
      [correo]
    );

    if (newUserResult.rows.length === 0) {
      return res.status(500).json({
        success: false,
        message: "Error al crear el usuario",
        error: { code: "USER_CREATION_FAILED" },
      } as ApiResponse);
    }

    const newUser = transformKeysToLowerCase(newUserResult.rows[0]);

    return res.status(201).json({
      success: true,
      message: "Usuario registrado exitosamente",
      data: {
        id: newUser.id_usuario,
        nombre: newUser.nombre,
        correo: newUser.correo,
      },
    } as ApiResponse);
  })
);
```

---

### PASO 4: Actualizar Endpoint GET /api/usuarios/:userId/vehiculos (10 minutos)

**Archivo:** `backend/index.ts` (búscar `GET /api/usuarios/:userId/vehiculos`)

**Cambiar de:**
```typescript
app.get("/api/usuarios/:userId/vehiculos", async (req: Request, res: Response) => {
  try {
    // SIN AUTENTICACIÓN - ❌ MALO
    const userId = req.params.userId;
    // ... código
```

**A:**
```typescript
app.get(
  "/api/usuarios/:userId/vehiculos",
  authMiddleware,
  authorizationMiddleware,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userIdValidation = validateUserId(req.params.userId);

    if (!userIdValidation.valid) {
      return res.status(400).json({
        success: false,
        message: userIdValidation.error,
        error: { code: "INVALID_USER_ID" },
      } as ApiResponse);
    }

    const userId = userIdValidation.value;

    const result = await query(
      `SELECT id_vehiculo, marca, modelo, placa, anio, capacidad, color, tipo_vehiculo
       FROM vehiculos
       WHERE id_usuario = :1`,
      [userId]
    );

    const vehiculos = transformKeysToLowerCase(result.rows);

    return res.status(200).json({
      success: true,
      data: vehiculos,
    } as ApiResponse);
  })
);
```

---

### PASO 5: Actualizar Endpoint PUT /api/usuarios/:userId/perfil (15 minutos)

**Archivo:** `backend/index.ts` (búscar `PUT /api/usuarios/:userId/perfil`)

**Cambiar de:**
```typescript
app.put("/api/usuarios/:userId/perfil", async (req: Request, res: Response) => {
  try {
    // SIN AUTENTICACIÓN - ❌ MALO
    // ... código
```

**A:**
```typescript
app.put(
  "/api/usuarios/:userId/perfil",
  authMiddleware,
  authorizationMiddleware,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userIdValidation = validateUserId(req.params.userId);

    if (!userIdValidation.valid) {
      return res.status(400).json({
        success: false,
        message: userIdValidation.error,
        error: { code: "INVALID_USER_ID" },
      } as ApiResponse);
    }

    const userId = userIdValidation.value;
    const profileValidation = validateProfileData(req.body);

    if (!profileValidation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        error: { code: "VALIDATION_ERROR", details: profileValidation.errors },
      } as ApiResponse);
    }

    // Construir solo los campos que fueron enviados
    const updateFields = [];
    const params = [];
    let paramIndex = 1;

    if (req.body.nombre !== undefined) {
      updateFields.push(`nombre = :${paramIndex}`);
      params.push(req.body.nombre);
      paramIndex++;
    }

    if (req.body.correo !== undefined) {
      updateFields.push(`correo = :${paramIndex}`);
      params.push(req.body.correo);
      paramIndex++;
    }

    if (req.body.telefono !== undefined) {
      updateFields.push(`telefono = :${paramIndex}`);
      params.push(req.body.telefono);
      paramIndex++;
    }

    // ... agregar otros campos

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields to update",
        error: { code: "NO_UPDATE_FIELDS" },
      } as ApiResponse);
    }

    // Agregar user ID al final de los parámetros
    params.push(userId);

    const sql = `UPDATE usuarios SET ${updateFields.join(", ")} WHERE id_usuario = :${paramIndex}`;

    await query(sql, params);

    return res.status(200).json({
      success: true,
      message: "Perfil actualizado correctamente",
    } as ApiResponse);
  })
);
```

---

### PASO 6: Proteger Endpoints de Vehículos (15 minutos)

**Archivo:** `backend/index.ts`

Agregar `authMiddleware` y `authorizationMiddleware` a:
- `POST /api/usuarios/:userId/vehiculos`
- `GET /api/usuarios/:userId/:vehiculoId`
- `PUT /api/usuarios/:userId/:vehiculoId`
- `DELETE /api/usuarios/:userId/:vehiculoId`

**Patrón:**
```typescript
app.post(
  "/api/usuarios/:userId/vehiculos",
  authMiddleware,
  authorizationMiddleware,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    // ... validar y procesar
  })
);
```

---

### PASO 7: Crear archivo .env (5 minutos)

**Copiar `backend/.env.example` a `backend/.env`:**

```bash
cp backend/.env.example backend/.env
```

**Editar `backend/.env`:**
```
DB_USER=C##PPI
DB_PASSWORD=1023
DB_CONNECTION_STRING=localhost:1521/xe
ENCRYPTION_KEY=your-32-character-random-key-here
BACKEND_PORT=3001
ALLOWED_ORIGINS=http://localhost:3000
NODE_ENV=development
```

---

### PASO 8: Actualizar package.json del Frontend (5 minutos)

```bash
cd frontend
npm install
```

Esto removerá bcryptjs y oracledb del node_modules.

---

### PASO 9: Probar la Aplicación (20 minutos)

1. **Iniciar backend:**
```bash
cd backend
npm install  # Si no lo has hecho
npm run dev
```

2. **En otra terminal, iniciar frontend:**
```bash
cd frontend
npm run dev
```

3. **Probar endpoints:**
   - POST /api/auth/login - Debe funcionar
   - GET /api/usuarios/1/vehiculos - Debe requerir autenticación
   - PUT /api/usuarios/1/perfil - Debe validar datos

---

## 📋 CHECKLIST DE IMPLEMENTACIÓN

### Fase 1 (Crítica)
- [ ] Crear `.env.example` y `.env`
- [ ] Remover bcryptjs y oracledb del frontend
- [ ] Actualizar CORS middleware
- [ ] Agregar imports de middleware y validadores
- [ ] Proteger endpoints con authMiddleware

### Fase 2 (Esta semana)
- [ ] Actualizar POST /api/auth/register con validación
- [ ] Actualizar GET /api/usuarios/:userId/vehiculos
- [ ] Actualizar PUT /api/usuarios/:userId/perfil
- [ ] Proteger endpoints de vehículos
- [ ] Probar manualmente todos los endpoints

### Fase 3 (Próxima semana)
- [ ] Agregar logging apropiado
- [ ] Implementar rate limiting (express-rate-limit)
- [ ] Validar todos los demás endpoints
- [ ] Tests de seguridad

---

## 🚨 IMPORTANTE

**NO desplegar a producción sin:**
1. ✅ Variables de entorno configuradas
2. ✅ Autenticación en todos los endpoints protegidos
3. ✅ Validación de entrada
4. ✅ Credenciales rotadas
5. ✅ HTTPS habilitado
6. ✅ Tests completados

---

## ❓ PREGUNTAS FRECUENTES

**P: ¿Qué pasa si no actualizo todos los endpoints?**
R: Los endpoints sin autenticación serán vulnerables. Cualquiera puede acceder a datos de otros usuarios.

**P: ¿Puedo desplegar sin cambiar CORS?**
R: NO. Sin validación de CORS, alguien puede hacer requests desde otro sitio.

**P: ¿Y si no valido entrada?**
R: Riesgo de SQL injection, XSS, y otros ataques.

**P: ¿Cuánto tiempo toma?**
R: ~2-3 horas para todos los pasos. Puedes hacerlo gradualmente.

---

## 📞 SOPORTE

Si tienes dudas sobre algún paso:
1. Revisa el archivo `AUDITORIA_ERRORES.md`
2. Consulta ejemplos en este archivo
3. Revisa el código en `backend/lib/middleware.ts` y `backend/lib/validators.ts`
