@AGENTS.md

# Car4You — Instrucciones del proyecto

> La arquitectura completa (frontend, backend, base de datos, seguridad y
> despliegue) está documentada en [AGENTS.md](./AGENTS.md). Este archivo solo
> añade reglas de trabajo específicas.

## Regla principal

Todas las funcionalidades deben quedar **perfectas, sin errores**. Antes de dar
por terminada una tarea, valida que el proyecto compila:

- Frontend: `npm run build` (desde `frontend/` o `npm run build` en la raíz).
- Backend: `npm run build` (desde `backend/`, usa `backend/tsconfig.json`).

## Arquitectura (resumen)

Monorepo con **npm workspaces**:

- **Frontend** — Next.js 16 (App Router) + React 19 + Tailwind v4. Puerto 3000.
- **Backend** — Express + Oracle Database (thin mode). Puerto 3001.
- El frontend **no** toca Oracle: consume el backend por `fetch`
  (server actions y hooks). `frontend/lib/db.ts` es un stub intencional.

Detalle de endpoints, variables de entorno y flujo de auth: ver `AGENTS.md`.

## Autenticación

- JWT HS256 (`jose`) en cookie `httpOnly` llamada `session`.
- `AUTH_SECRET` debe ser **idéntico** en `backend/.env` y `frontend/.env.local`.
- ⚠️ Contraseñas en **texto plano** (intencional para el demo; el login compara
  directo, sin bcrypt). No migrar a bcrypt salvo que se pida.
- La protección de rutas por rol vive en
  [`frontend/proxy.ts`](./frontend/proxy.ts) (matcher `/dashboard/:path*`),
  complementada con `getSession()` en
  [`frontend/app/actions/auth.ts`](./frontend/app/actions/auth.ts).

## Base de datos (Oracle)

Scripts en `backend/sql/`. Orden desde cero: `02 → 03 → 05` y, opcionalmente,
`06_DATOS_PRUEBA_COMPLETO.sql` (canónico). Ver
[`backend/sql/INSTRUCCIONES_EJECUCION.md`](./backend/sql/INSTRUCCIONES_EJECUCION.md).

> No usar `06_DATOS_PRUEBA_ESTRUCTURA_ACTUAL.sql` (obsoleto; columnas antiguas).

## Verificación

- No hay tests automatizados configurados.
- Validar compilando frontend y backend.
- Pruebas manuales: registro, login (texto plano), cambio de estado del Navbar entre
  invitado/autenticado, y que `/dashboard/*` redirija a `/login` sin sesión.

## Notas / limitaciones conocidas

- El **chat es Socket.io en memoria** (`chatRooms` Map en `backend/index.ts`): se pierde
  al reiniciar el backend y no escala a varias instancias. Suficiente para la demo.
- El esquema Oracle desplegado es **mínimo**; varios `.sql` del repo describen tablas más
  ricas que NO existen. Ver el aviso en [AGENTS.md](./AGENTS.md) (sección Base de datos).
