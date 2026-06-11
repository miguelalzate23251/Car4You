# Car4You Project Structure - Complete Overview

## 📂 Root Directory

```
car4you/
├── frontend/                    ← Next.js Frontend Application
├── backend/                     ← Express.js Backend API Server
├── QUICK_START.md              ← ⭐ Start here (5 minute setup)
├── SETUP_COMPLETE.md           ← Complete setup guide with all details
├── VERIFICATION_CHECKLIST.md   ← Use to verify everything works
├── PROJECT_STRUCTURE.md        ← This file
└── package.json                ← Monorepo root (npm workspaces)
```

---

## 🎨 Frontend Structure

```
frontend/
├── .env.local                  ← Environment variables (NEXT_PUBLIC_BACKEND_URL)
├── .gitignore
├── next.config.js              ← Next.js configuration
├── tailwind.config.js          ← Tailwind CSS configuration
├── tsconfig.json               ← TypeScript configuration
├── package.json                ← Dependencies (React, Next.js)
│
├── app/                        ← App Router (Next.js 13+)
│   ├── page.tsx               ← Home page (/)
│   ├── layout.tsx             ← Root layout
│   │
│   ├── actions/               ← Server Actions (TSX)
│   │   ├── auth.ts            ⭐ CRITICAL: Auth logic (calls backend API)
│   │   └── [other actions]
│   │
│   ├── login/                 ← Login page
│   │   ├── page.tsx
│   │   └── components/
│   │
│   ├── registro/              ← Registration page
│   │   ├── page.tsx
│   │   └── components/
│   │
│   ├── landing/               ← Landing page
│   │   └── page.tsx
│   │
│   └── dashboard/             ← Protected dashboard routes
│       ├── page.tsx
│       ├── seleccionar-rol/   ← Role selection
│       ├── pasajero/          ← Passenger dashboard
│       │   ├── page.tsx
│       │   ├── perfil/        ← Profile page
│       │   ├── reservas/      ← Bookings
│       │   └── pagos/         ← Payments
│       ├── conductor/         ← Driver dashboard
│       │   ├── page.tsx
│       │   ├── vehiculo/      ← Vehicle management
│       │   └── viajes/        ← Trips
│       └── admin/             ← Admin dashboard
│           ├── page.tsx
│           ├── usuarios/      ← User management
│           ├── reportes/      ← Reports
│           └── tablas/        ← Reference tables
│
├── lib/                       ← Utilities & Types
│   ├── db.ts                  ⚠️ DEPRECATED: Direct DB access (not used anymore)
│   ├── types.ts               ← TypeScript type definitions
│   └── [other utilities]
│
├── components/                ← Reusable React components
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── Navigation.tsx
│   └── [other components]
│
├── public/                    ← Static assets
│   ├── images/
│   ├── icons/
│   └── [other static files]
│
├── styles/                    ← Global styles
│   └── globals.css
│
├── node_modules/             ← Dependencies (auto-generated)
└── Documentation files
    ├── TABLAS_TIPO_REFERENCIA.md
    ├── EJEMPLOS_ORACLE.ts
    └── MIGRACION_ORACLE.md
```

### Key Frontend Files Explained

| File | Purpose | Notes |
|------|---------|-------|
| `app/actions/auth.ts` | Server actions for login/register | **CRITICAL** - Calls backend API at `http://localhost:3001` |
| `.env.local` | Environment variables | Must include `NEXT_PUBLIC_BACKEND_URL=http://localhost:3001` |
| `lib/db.ts` | Database abstraction layer | ⚠️ No longer used - kept for reference |
| `lib/types.ts` | TypeScript types | Shared types between frontend and backend |

---

## 🔧 Backend Structure

```
backend/
├── .env                       ← Environment variables (DB credentials, port)
├── .gitignore
├── index.ts                   ⭐ CRITICAL: Express server & all API endpoints
├── package.json               ← Dependencies (Express, Oracle, etc)
├── tsconfig.json              ← TypeScript configuration
│
├── lib/                       ← Backend utilities
│   ├── db.ts                  ⭐ CRITICAL: Oracle connection pooling
│   └── types.ts               ← Shared types
│
├── node_modules/              ← Dependencies (auto-generated)
├── dist/                      ← Compiled JavaScript (auto-generated)
│
└── Documentation files
    ├── README.md
    ├── SETUP.md
    └── SETUP_COMPLETE.md
```

### Key Backend Files Explained

| File | Purpose | Notes |
|------|---------|-------|
| `index.ts` | Express server setup & all API routes | 🎯 Contains all endpoints: `/api/auth/*`, `/api/data/*`, `/api/health` |
| `lib/db.ts` | Oracle connection pooling & query execution | Manages connection pool, executes SQL queries, returns `{rows, rowCount}` |
| `.env` | Database credentials & server config | Contains: `DB_USER`, `DB_PASSWORD`, `DB_CONNECTION_STRING`, `BACKEND_PORT`, `FRONTEND_URL` |

---

## 🔄 Data Flow Diagram

### Authentication Flow (Login)

```
┌─────────────────────────────────────────────────────────────┐
│                        USER                                 │
│                  (Web Browser)                              │
│              1. Enter email & password                      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
        ┌────────────────────────┐
        │  Frontend (Next.js)    │
        │  http://localhost:3000 │
        │                        │
        │  /login/page.tsx       │ 2. Collect form data
        │  ↓                     │
        │  app/actions/auth.ts   │ 3. Call backend API
        │  loginUser()           │
        └────────┬───────────────┘
                 │ 4. fetch() to http://localhost:3001/api/auth/login
                 ↓
        ┌────────────────────────────────┐
        │  Backend (Express.js)          │
        │  http://localhost:3001         │
        │                                │
        │  POST /api/auth/login          │ 5. Validate credentials
        │  ↓                             │
        │  lib/db.ts query()             │ 6. Query Oracle DB
        │  SELECT FROM usuarios          │
        └────────┬───────────────────────┘
                 │ 7. Return user data
                 ↓
        ┌────────────────────────────────┐
        │  Oracle Database               │
        │  localhost:1521/xe             │
        │  User: C##PPI                  │
        │  Table: usuarios               │
        │  ⬆️ Provides user record        │
        └────────────────────────────────┘
                 ↑
                 │ 8. Return {success, user}
        ┌────────┴───────────────────────┐
        │  Backend Response              │
        │  {                             │
        │    success: true,              │
        │    user: { id, nombre, ... }   │
        │  }                             │
        └────────┬───────────────────────┘
                 │
                 ↓ 9. Receive response
        ┌────────────────────────┐
        │  Frontend              │
        │  auth.ts               │ 10. Set session cookie
        │  setSessionCookie()    │
        │  ↓                     │
        │  redirect("/dashboard")│ 11. Redirect user
        └────────────────────────┘
                 ↓
        ┌────────────────────────┐
        │  Dashboard             │
        │  (Protected page)      │
        └────────────────────────┘
```

### API Request/Response Format

```json
// Request: POST /api/auth/login
{
  "correo": "test@example.com",
  "contrasena": "password123"
}

// Response: 200 OK
{
  "success": true,
  "message": "Inicio de sesión exitoso",
  "user": {
    "id": 1,
    "nombre": "Test User",
    "correo": "test@example.com",
    "rol": "PASAJERO"
  }
}
```

---

## 🗄️ Database Schema

### Oracle Tables (C##PPI)

```sql
-- usuarios: Stores user accounts
CREATE TABLE usuarios (
  id_usuario NUMBER PRIMARY KEY,
  nombre VARCHAR2(255) NOT NULL,
  correo VARCHAR2(255) NOT NULL UNIQUE,
  contrasena VARCHAR2(255) NOT NULL,
  telefono VARCHAR2(255),
  id_rol NUMBER NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT SYSDATE
);

-- tipos_roles: User role types
CREATE TABLE tipos_roles (
  id_rol NUMBER PRIMARY KEY,
  nombre VARCHAR2(50) NOT NULL,
  activo NUMBER DEFAULT 1
);

-- ciudades: Available cities
CREATE TABLE ciudades (
  id_ciudad NUMBER PRIMARY KEY,
  nombre VARCHAR2(255) NOT NULL,
  departamento VARCHAR2(255),
  activo NUMBER DEFAULT 1
);

-- [Plus many other tables for vehicles, trips, payments, etc.]
```

---

## 🌐 API Endpoints

### Authentication Endpoints

```
POST /api/auth/register    - Register new user
POST /api/auth/login       - Authenticate user
```

### Data Endpoints

```
GET /api/data/ciudades     - Get list of cities
GET /api/data/tipos-roles  - Get list of roles
```

### Health Check

```
GET /api/health            - Verify backend ↔ Oracle connectivity
```

---

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    PUBLIC (Internet)                    │
│                                                         │
│  ┌────────────────────────────────────────────────┐   │
│  │         Frontend (Port 3000)                   │   │
│  │  ✓ No credentials stored here                  │   │
│  │  ✓ Can't directly access database              │   │
│  │  ✗ Session cookies are HTTP-only               │   │
│  └────────────────────────────────────────────────┘   │
│                      ↓ (HTTP)                          │
│                                                         │
└─────────────────────────────────────────────────────────┘
           ↓
┌─────────────────────────────────────────────────────────┐
│                   PRIVATE (Localhost)                   │
│                                                         │
│  ┌────────────────────────────────────────────────┐   │
│  │         Backend API (Port 3001)                │   │
│  │  ✓ Receives HTTP requests from frontend        │   │
│  │  ✓ Validates user credentials                  │   │
│  │  ✓ Credentials stored in .env (not exposed)    │   │
│  │  ✓ Handles all database queries                │   │
│  │  ✓ CORS protection (only allows origin)        │   │
│  └────────────────────────────────────────────────┘   │
│                      ↓ (TCP/IP)                        │
│                                                         │
│  ┌────────────────────────────────────────────────┐   │
│  │      Oracle Database (Port 1521)               │   │
│  │  User: C##PPI / Password: 1023                 │   │
│  │  ✓ Only accessible from backend                │   │
│  │  ✓ Credentials stored in backend/.env          │   │
│  └────────────────────────────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Deployment Architecture

### Development (Local)

```
Your Computer
├── Frontend: http://localhost:3000
├── Backend:  http://localhost:3001
└── Oracle:   localhost:1521/xe
```

### Production (Example)

```
Domain: car4you.com
├── Frontend: https://car4you.com (deployed to Vercel/Netlify)
├── Backend:  https://api.car4you.com (deployed to Heroku/AWS)
└── Oracle:   cloud-database.oracle.com (Oracle Cloud)
```

---

## 📋 Environment Variables Summary

### Backend (.env)
- `DB_USER` - Oracle user (C##PPI)
- `DB_PASSWORD` - Oracle password (1023)
- `DB_CONNECTION_STRING` - Oracle connection (localhost:1521/xe)
- `BACKEND_PORT` - Server port (3001)
- `FRONTEND_URL` - CORS origin (http://localhost:3000)
- `NODE_ENV` - Environment (development/production)

### Frontend (.env.local)
- `NEXT_PUBLIC_BACKEND_URL` - Backend API URL (http://localhost:3001)
- `NEXT_PUBLIC_APP_URL` - Frontend URL (http://localhost:3000)
- `NODE_ENV` - Environment (development/production)

---

## 🔄 Development Workflow

1. **Edit** frontend files → Next.js hot-reload
2. **Edit** backend files → tsx watch auto-restarts
3. **Both servers** run simultaneously in separate terminals
4. **Frontend** calls backend API (HTTP)
5. **Backend** queries Oracle database (TCP/IP)

---

## 📚 Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 15 | React framework with Server Actions |
| **Frontend** | TypeScript | Type-safe JavaScript |
| **Frontend** | Tailwind CSS | Utility-first CSS framework |
| **Backend** | Express.js | REST API framework |
| **Backend** | TypeScript | Type-safe JavaScript |
| **Backend** | oracledb 6.3 | Oracle database driver (Thin Mode) |
| **Backend** | bcryptjs | Password hashing |
| **Database** | Oracle 21c+ | Relational database |
| **DevTools** | tsx | TypeScript execution |

---

## ✅ Next Steps

1. Read **QUICK_START.md** for 5-minute setup
2. Follow **SETUP_COMPLETE.md** for detailed configuration
3. Use **VERIFICATION_CHECKLIST.md** to verify everything works
4. Start coding! 🚀

---

**Questions? Check the documentation files or the troubleshooting section in SETUP_COMPLETE.md**
