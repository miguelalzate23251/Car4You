# Backend - Car4You

Servicios y conexión a base de datos para Car4You.

## Estructura

```
backend/
├── lib/
│   ├── db.ts          ← Conexión a PostgreSQL (AQUÍ CONECTAS PGADMIN4)
│   └── types.ts       ← Tipos TypeScript compartidos
├── index.ts           ← Entry point que exporta db, types, query()
├── package.json       ← Dependencias (pg, @types/pg)
└── README.md
```

## Conexión a pgAdmin4

### Paso 1: Crear tabla en PostgreSQL

En **pgAdmin4**, ejecuta este SQL en tu base de datos `car4you`:

```sql
CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  correo VARCHAR(255) NOT NULL UNIQUE,
  contrasena VARCHAR(255) NOT NULL,
  telefono VARCHAR(255),
  id_rol INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tipos_roles (
  id_rol SERIAL PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL
);

INSERT INTO tipos_roles (id_rol, nombre) VALUES
  (1, 'PASAJERO'),
  (2, 'CONDUCTOR'),
  (3, 'ADMIN')
ON CONFLICT (id_rol) DO NOTHING;

-- Opcional: crear índice en correo para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_usuarios_correo ON usuarios(correo);
```

### Paso 2: Configurar variables de entorno

En la **raíz del monorepo** (`c:\Users\ma220\PPI_nextJs\car4you\`), crea archivo `.env.local`:

```env
# PostgreSQL Connection (pgAdmin4 credentials)
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=tu_contraseña_de_postgres
PGDATABASE=car4you

# Frontend config
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **IMPORTANTE**: Reemplaza `tu_contraseña_de_postgres` con tu contraseña real de PostgreSQL.

### Paso 3: Ubicación del código de conexión

**Archivo:** `backend/lib/db.ts`

Este archivo contiene la configuración del pool de conexiones a PostgreSQL:

```typescript
const pool = new Pool({
  host: process.env.PGHOST || "localhost",
  port: parseInt(process.env.PGPORT || "5432"),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
});
```

**Aquí es donde se leen las variables de entorno de pgAdmin4.**

### Paso 4: Función para consultar la BD

**Función:** `query()` en `backend/lib/db.ts`

Úsala en `frontend/app/actions/auth.ts` para ejecutar queries:

```typescript
import { query } from "backend";

// Ejemplo: buscar usuario por correo
const result = await query(
  "SELECT * FROM usuarios WHERE correo = $1",
  [correo]
);
```

## Flujo de Datos

```
frontend/app/actions/auth.ts
    ↓ (importa query de backend)
backend/index.ts (re-exporta)
    ↓
backend/lib/db.ts (pool.query())
    ↓
PostgreSQL (pgAdmin4)
```

## Próximos pasos

1. **Crea `.env.local`** en la raíz (`c:\Users\ma220\PPI_nextJs\car4you\.env.local`)
2. **Ejecuta el SQL** de la tabla `usuarios` en pgAdmin4
3. **Inicia el servidor**: `npm run dev` (desde la raíz)
4. **Prueba registro/login**: ve a `http://localhost:3000/registro`

## Troubleshooting

**Error: "connect ECONNREFUSED"**
- Verifica que PostgreSQL esté corriendo
- Verifica credenciales en `.env.local`
- Verifica que la BD `car4you` existe

**Error: "relation \"usuarios\" does not exist"**
- Ejecuta el SQL CREATE TABLE en pgAdmin4
- Verifica que estés conectado a la BD correcta

**Error: "password authentication failed"**
- Verifica contraseña de PostgreSQL en `.env.local`
- Usa `postgres` como usuario por defecto

## Archivo clave para conexión pgAdmin4

📍 **`backend/lib/db.ts`** ← Edita aquí si necesitas cambiar host, puerto, usuario, o base de datos de pgAdmin4.
