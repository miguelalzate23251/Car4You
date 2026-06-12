# Sistema de Autenticación Car4You - Guía de Configuración

## 1. Configuración de Variables de Entorno

Copia el archivo `.env.local.example` a `.env.local` y actualiza con tus credenciales de PostgreSQL:

```env
# PostgreSQL Database Configuration
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=tu_contraseña
PGDATABASE=car4you

# App configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 2. Estructura de Base de Datos

Asegúrate de que la tabla `usuarios` existe en PostgreSQL con la siguiente estructura:

```sql
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  correo VARCHAR(255) NOT NULL UNIQUE,
  contraseña VARCHAR(255) NOT NULL,
  rol VARCHAR(50) NOT NULL DEFAULT 'pasajero',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  activo BOOLEAN DEFAULT TRUE
);
```

## 3. Rutas Públicas (sin autenticación)

- `GET /` - Landing page (redirige a `/landing`)
- `GET /landing` - Página de bienvenida pública
- `GET /login` - Página de inicio de sesión
- `GET /registro` - Página de registro

## 4. Rutas Protegidas (requieren autenticación)

### Pasajero
- `GET /dashboard/pasajero` - Dashboard pasajero
- `GET /dashboard/pasajero/reservas` - Mis reservas
- `GET /dashboard/pasajero/pagos` - Historial de pagos
- `GET /dashboard/pasajero/perfil` - Mi perfil

### Conductor
- `GET /dashboard/conductor` - Dashboard conductor
- `GET /dashboard/conductor/viajes` - Mis viajes
- `GET /dashboard/conductor/vehiculo` - Mi vehículo

### Administrador
- `GET /dashboard/admin` - Métricas globales
- `GET /dashboard/admin/usuarios` - Control de usuarios
- `GET /dashboard/admin/reportes` - Reportes
- `GET /dashboard/admin/tablas` - Tablas tipo (CRUD)

## 5. Flujo de Autenticación

### Registro
1. Usuario llena formulario en `/registro`
2. `registerUser()` (server action) valida datos
3. Encripta contraseña con `bcryptjs`
4. Inserta en tabla `usuarios` con rol `'pasajero'`
5. Crea cookie HTTP-Only con sesión
6. Redirige a `/dashboard/pasajero`

### Login
1. Usuario llena formulario en `/login`
2. `loginUser()` (server action) busca usuario por correo
3. Compara contraseña encriptada
4. Crea cookie HTTP-Only con sesión
5. Redirige al dashboard según rol

### Logout
1. Botón "Cerrar Sesión" en Navbar dispara `logoutUser()`
2. Elimina cookie de sesión
3. Redirige a `/login?logout=true`

## 6. Seguridad

- ✅ Contraseñas encriptadas con bcryptjs (10 rondas)
- ✅ Cookies HTTP-Only (no accesibles desde JavaScript)
- ✅ Cookies SameSite=Lax (CSRF protection)
- ✅ Middleware valida rol en cada solicitud
- ✅ Rutas protegidas redirigen a login si no hay sesión

## 7. Pruebas Manuales

### Test 1: Registro nuevo usuario
1. Ir a http://localhost:3000/registro
2. Llenar: Nombre, correo, contraseña (mín 6 chars)
3. Confirmación de contraseña
4. Click "Registrarse"
5. ✅ Debe redirigir a `/dashboard/pasajero`

### Test 2: Login con usuario creado
1. Ir a http://localhost:3000/logout (o refresh después de registro)
2. Navbar debe mostrar "Iniciar Sesión" + "Registrarse"
3. Click "Iniciar Sesión"
4. Llenar correo y contraseña
5. Click "Iniciar Sesión"
6. ✅ Debe redirigir a `/dashboard/pasajero`
7. ✅ Navbar debe mostrar nombre + botón "Cerrar Sesión"

### Test 3: Logout
1. Desde cualquier dashboard autenticado
2. Click botón "Cerrar Sesión" (rojo en navbar)
3. ✅ Debe redirigir a `/login?logout=true`
4. ✅ Debe mostrar mensaje verde "Has cerrado sesión correctamente"

### Test 4: Protección de rutas
1. Sin autenticación, intentar acceder a `/dashboard/pasajero`
2. ✅ Debe redirigir a `/login`
3. Autenticarse como pasajero
4. Intentar acceder a `/dashboard/conductor`
5. ✅ Debe redirigir a `/dashboard/pasajero`

### Test 5: Modo claro/oscuro
1. Click botón de tema en navbar
2. ✅ Debe alternar entre modo oscuro y claro
3. Hacer logout
4. ✅ La preferencia de tema debe persistir

## 8. Archivos Creados

```
lib/
├── db.ts                 # Conexión a PostgreSQL
├── types.ts              # Tipos de autenticación

app/
├── actions/
│   └── auth.ts           # Server actions (login, registro, logout)
├── landing/
│   └── page.tsx          # Landing pública
├── login/
│   ├── page.tsx          # Página login (server)
│   └── form.tsx          # Formulario login (cliente)
├── registro/
│   ├── page.tsx          # Página registro (server)
│   └── form.tsx          # Formulario registro (cliente)
└── layout.tsx            # Actualizado con ThemeProvider

components/
├── Navbar.tsx            # Actualizado con session awareness

middleware.ts            # Protección de rutas por rol
.env.local              # Variables de entorno (NO commitar)
```

## 9. Notas Importantes

- La sesión se almacena en una cookie HTTP-Only de 7 días
- El middleware valida la sesión en cada solicitud
- Los datos de la sesión se leen desde la cookie (rol, nombre, correo)
- Cada rol solo puede acceder a sus rutas específicas
- Las contraseñas NUNCA se envían en las cookies

## 10. Próximos Pasos (Opcional)

- [ ] Agregar validación de email (confirmar correo)
- [ ] Agregar recuperación de contraseña
- [ ] Agregar cambio de contraseña
- [ ] Agregar cambio de rol (pasajero → conductor)
- [ ] Agregar autenticación de 2FA
