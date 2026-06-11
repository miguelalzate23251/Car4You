# Car4You — Guía de Arquitectura

Plataforma de viajes compartidos (carpooling). Monorepo con dos paquetes: un
**frontend** Next.js y un **backend** Express conectado a **Oracle Database**.

Este documento describe la arquitectura **real** del proyecto. Es la fuente de
verdad para entender cómo encajan las piezas antes de modificar código.

---

## 1. Estructura del monorepo

```
car4you/
├── package.json          # raíz: npm workspaces (frontend, backend)
├── frontend/             # Next.js 16 (App Router, React 19)
├── backend/              # Express + Oracle (thin mode), TypeScript vía tsx
└── backend/sql/          # Scripts SQL para montar la base de datos Oracle
```

El root usa **npm workspaces**. Scripts útiles desde la raíz:

| Comando | Acción |
|---|---|
| `npm run dev` | Levanta el frontend (`next dev`, puerto 3000) |
| `npm run dev:backend` | Levanta el backend (`tsx watch`, puerto 3001) |
| `npm run build` | Build de producción del frontend |
| `npm run install:all` | Instala dependencias de todos los workspaces |

> Para trabajar localmente necesitas **dos terminales**: una con el backend y
> otra con el frontend (o levantar ambos con tu gestor de procesos preferido).

---

## 2. Flujo de la aplicación

```
Navegador ──> Next.js (frontend, :3000) ──fetch──> Express (backend, :3001) ──> Oracle DB
```

- El **frontend NO accede a Oracle directamente.** Toda la lógica de datos vive
  en el backend Express.
- El frontend consume el backend por HTTP (`fetch`) usando dos vías:
  - **Server Actions** (`frontend/app/actions/auth.ts`) para login / registro /
    logout — corren en el servidor de Next y manejan la cookie de sesión.
  - **Hooks de cliente** (`frontend/hooks/useVehiculos.ts`, `useViajes.ts`,
    `useConductor.ts`) que llaman al backend desde el navegador.
- La URL del backend se configura con `BACKEND_URL` /
  `NEXT_PUBLIC_BACKEND_URL` (por defecto `http://localhost:3001`).

> ⚠️ `frontend/lib/db.ts` es un **stub intencional**: lanza un error si alguien
> intenta usarlo. Existe solo para que imports antiguos fallen de forma
> explícita. No hay acceso directo a Oracle desde el frontend.

---

## 3. Backend (`backend/`)

- **Entrada:** `index.ts` — define todos los endpoints REST y arranca Express.
- **Datos:** `lib/db.ts` — capa de acceso a Oracle. Usa **thin mode**
  (`oracledb` puro Node, sin Oracle Instant Client) y un **pool de conexiones**
  perezoso (`car4you_backend_pool`).
- `lib/types.ts` y `lib/validators.ts` son utilidades de apoyo (tipos y
  validación) disponibles para futuras refactorizaciones.

### Endpoints principales

| Método | Ruta | Propósito |
|---|---|---|
| GET | `/api/health` | Healthcheck |
| POST | `/api/auth/login` | Login (compara contraseña en texto plano — demo) |
| POST | `/api/auth/register` | Registro |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/me` | Sesión actual |
| GET | `/api/usuarios/:id` | Usuario por id |
| GET/POST | `/api/viajes` | Viajes |
| GET | `/api/pasajero/viajes-disponibles` | Viajes disponibles |
| GET/POST | `/api/pasajero/reservas[...]` | Reservas del pasajero |
| GET | `/api/conductor/viajes/:conductorId` | Viajes del conductor |
| GET | `/api/conductor/reservas/:conductorId` | Reservas del conductor |
| GET | `/api/admin/usuarios` | Usuarios (admin) |
| GET | `/api/admin/viajes` | Viajes (admin) |

### Build / ejecución del backend

- Dev: `npm run dev` (dentro de `backend/`) → `tsx watch index.ts`.
- Typecheck/compilación: `npm run build` → `tsc` (usa `backend/tsconfig.json`,
  salida en `backend/dist/`).

---

## 4. Frontend (`frontend/`)

- **Next.js 16 (App Router)** con **React 19** y Tailwind CSS v4.
- Rutas relevantes en `app/`: `/` (landing), `/login`, `/registro`,
  `/dashboard/{admin,conductor,pasajero}`, `/dashboard/seleccionar-rol`.
  `/landing` es un `redirect("/")` mantenido por compatibilidad.
- Estado de tema (claro/oscuro) en `context/ThemeContext.tsx`
  (re-exportado por `components/ThemeProvider.tsx`).
- **Protección de rutas:** la lógica de guardado por rol vive en
  `frontend/proxy.ts` (verifica el JWT de la cookie `session`, matcher
  `"/dashboard/:path*"`). La sesión también se lee server-side con
  `getSession()` en `app/actions/auth.ts`.

---

## 5. Autenticación y seguridad

- **JWT HS256** firmado con `jose`. El secreto es `AUTH_SECRET` y **debe ser
  idéntico** en `backend/.env` y `frontend/.env.local`.
- La sesión se guarda en una **cookie `httpOnly`** (no accesible por JS del
  cliente → mitiga XSS). Por eso el frontend lee la sesión en el servidor.
- ⚠️ **Contraseñas en TEXTO PLANO** (decisión intencional para el demo académico).
  El login compara `USUARIOS.CONTRASENA === password` directamente y el registro
  guarda la contraseña tal cual. `bcryptjs` figura como dependencia pero **no se usa**
  para comparar. Para producción habría que migrar a bcrypt.
- **CORS** restringido a `ALLOWED_ORIGINS` con `credentials: true`.

### Checklist de seguridad para producción

- [ ] Reemplazar `AUTH_SECRET` por un valor aleatorio fuerte (≥ 32 chars) y
      mantenerlo idéntico en backend y frontend.
- [ ] Reemplazar `ENCRYPTION_KEY` si todavía hay contraseñas en formato legacy.
- [ ] `NODE_ENV=production` en el backend (obliga a definir las credenciales de
      Oracle; sin fallbacks de desarrollo).
- [ ] `ALLOWED_ORIGINS` apuntando al dominio real del frontend (HTTPS).
- [ ] Cookies de sesión con `Secure` + `SameSite` adecuados bajo HTTPS.
- [ ] Nunca commitear `.env` / `.env.local` (ya cubiertos por `.gitignore`).

---

## 6. Variables de entorno

### `backend/.env`

```env
DB_USER="C##PPI"
DB_PASSWORD=...
DB_CONNECTION_STRING="localhost:1521/xe"
BACKEND_PORT=3001
NODE_ENV=development
AUTH_SECRET=...            # idéntico al del frontend
ENCRYPTION_KEY=...         # legacy AES
ALLOWED_ORIGINS=http://localhost:3000
FRONTEND_URL=http://localhost:3000
```

### `frontend/.env.local`

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
BACKEND_URL=http://localhost:3001
AUTH_SECRET=...            # idéntico al del backend
NODE_ENV=development
```

---

## 7. Base de datos (Oracle)

Scripts en `backend/sql/` (ver `backend/sql/INSTRUCCIONES_EJECUCION.md`).
Orden recomendado desde cero:

1. `02_CREAR_TABLAS.sql` — crea las tablas.
2. `03_CREAR_INDICES.sql` — índices.
3. `05_DATOS_INICIALES.sql` — catálogos (roles, ciudades, marcas, métodos de pago…).
4. *(opcional, datos de prueba)* `06_DATOS_PRUEBA_COMPLETO.sql` — **canónico**.

`01_LIMPIAR_TABLAS.sql` vacía las tablas; `04_ESQUEMA_BDATOS.sql` es
documentación. La columna real en `USUARIOS` es **`ID_ROL`** (FK a `TIPOS_ROLES`).

> ⚠️ **Esquema real vs scripts:** la BD Oracle desplegada es **mínima** y NO coincide
> con varios `.sql` de este repo (que describen tablas más ricas). Columnas reales
> (verificadas vía `USER_TAB_COLUMNS`): `USUARIOS(ID_USUARIO,NOMBRE,CORREO,CONTRASENA,
> TELEFONO,ID_ROL)`; los catálogos `ESTADOS_*`/`MARCAS_VEHICULOS`/`METODOS_PAGO`/
> `TIPOS_ROLES` son solo `ID + NOMBRE` (CIUDADES suma `DEPARTAMENTO`). No existen
> `DESCRIPCION`, `ACTIVO`, `PAIS`, `PAIS_ORIGEN`, `id_tipo_rol`. Verifica contra la BD,
> no contra los `.sql`, antes de tocar queries.

> `06_DATOS_PRUEBA_ESTRUCTURA_ACTUAL.sql` está **OBSOLETO**: usa nombres de
> columna antiguos (`ID_ROL`) que no coinciden con el esquema actual. No lo
> ejecutes; usa `06_DATOS_PRUEBA_COMPLETO.sql`.

---

## 8. Despliegue en la web (resumen)

- **Frontend (Next.js):** desplegable en Vercel o Node host. Define las
  variables de entorno (`BACKEND_URL` apuntando al backend público, `AUTH_SECRET`).
- **Backend (Express + Oracle):** requiere un host Node con acceso de red a la
  base Oracle. Define las variables de `backend/.env`, `NODE_ENV=production` y
  `ALLOWED_ORIGINS` con el dominio del frontend.
- Asegura **HTTPS** en ambos para que las cookies `httpOnly`/`Secure` funcionen.
