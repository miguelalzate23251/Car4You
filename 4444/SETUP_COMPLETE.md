# Car4You - Complete Setup Guide (Oracle Database)

## ✅ Architecture Overview

The application now uses a **proper 3-tier architecture**:

```
┌─────────────────┐
│   Frontend      │ (Next.js on port 3000)
│   (React)       │
└────────┬────────┘
         │ (API calls via HTTP)
         ↓
┌─────────────────┐
│   Backend API   │ (Express.js on port 3001)
│   (Express)     │
└────────┬────────┘
         │ (SQL queries)
         ↓
┌─────────────────┐
│   Oracle DB     │ (localhost:1521/xe)
│   (C##PPI)      │ (Thin Mode - no native deps)
└─────────────────┘
```

**Key Change**: Frontend no longer connects directly to the database. All database operations go through the backend API, ensuring:
- ✅ Security (credentials not exposed to client)
- ✅ Scalability (API can be deployed separately)
- ✅ Maintainability (centralized business logic)
- ✅ CORS protection (controlled cross-origin requests)

---

## 📦 Installation & Setup

### Step 1: Install Backend Dependencies

```bash
cd car4you/backend
npm install
```

**Dependencies installed:**
- `express` - REST API framework
- `cors` - Cross-Origin Resource Sharing
- `oracledb@6.3.0` - Oracle Database driver (Thin Mode)
- `bcryptjs` - Password hashing
- `dotenv` - Environment variables
- `typescript` - Type safety
- `tsx` - TypeScript execution

### Step 2: Install Frontend Dependencies

```bash
cd car4you/frontend
npm install
```

**Dependencies installed:**
- All Next.js dependencies
- `oracledb` (kept for backward compatibility, not currently used)

### Step 3: Verify Environment Variables

#### Backend Configuration
**File:** `car4you/backend/.env`
```env
# Oracle Database Configuration
DB_USER=C##PPI
DB_PASSWORD=1023
DB_CONNECTION_STRING=localhost:1521/xe

# Backend Configuration
BACKEND_PORT=3001
NODE_ENV=development

# Frontend URL (para CORS)
FRONTEND_URL=http://localhost:3000

# Debug
DEBUG=true
```

#### Frontend Configuration
**File:** `car4you/frontend/.env.local`
```env
# Oracle Database Configuration (kept for backward compatibility)
DB_USER="C##PPI"
DB_PASSWORD="1023"
DB_CONNECTION_STRING="localhost:1521/xe"

# THIN MODE: No requiere Oracle Client instalado
ORACLEDB_MODE="thin"

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Backend API URL (CRITICAL - must point to backend server)
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001

# Debug (opcional - cambiar a "false" en producción)
NODE_ENV=development
```

---

## 🚀 Starting the Application

### Terminal 1: Start Backend Server

```bash
cd car4you/backend
npm run dev
```

**Expected Output:**
```
╔════════════════════════════════════════════════════════════╗
║                  🚀 BACKEND CAR4YOU                        ║
╚════════════════════════════════════════════════════════════╝

📡 Servidor ejecutándose en: http://localhost:3001
🗄️  Base de datos: Oracle (localhost:1521/xe)
👤 Usuario: C##PPI
📡 CORS habilitado para: http://localhost:3000

✅ Prueba la conexión en: http://localhost:3001/api/health
```

### Terminal 2: Start Frontend Server

```bash
cd car4you/frontend
npm run dev
```

**Expected Output:**
```
  ▲ Next.js 15.0.0
  - Local:        http://localhost:3000
  
  ready - started server on http://localhost:3000
```

---

## 🧪 Testing the Application

### Test 1: Health Check (Backend → Oracle)

Test that the backend can connect to Oracle:

```bash
curl http://localhost:3001/api/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Backend conectado a Oracle correctamente",
  "timestamp": "2026-05-18T03:50:00.000Z"
}
```

**If this fails:**
1. Verify Oracle is running: `sqlplus C##PPI/1023@localhost:1521/xe`
2. Verify backend .env has correct credentials
3. Check backend console for detailed error messages

### Test 2: Register New User

**Method:** POST  
**URL:** `http://localhost:3001/api/auth/register`  
**Body:**
```json
{
  "nombre": "Test User",
  "correo": "test@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Using cURL:**
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Test User",
    "correo": "test@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "user": {
    "id": 1,
    "nombre": "Test User",
    "correo": "test@example.com",
    "id_rol": 1
  }
}
```

### Test 3: Login

**Method:** POST  
**URL:** `http://localhost:3001/api/auth/login`  
**Body:**
```json
{
  "correo": "test@example.com",
  "contrasena": "password123"
}
```

**Using cURL:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "correo": "test@example.com",
    "contrasena": "password123"
  }'
```

**Expected Response:**
```json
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

### Test 4: Frontend Login Form

1. Open `http://localhost:3000`
2. Navigate to Login page
3. Enter credentials: `test@example.com` / `password123`
4. Click "Iniciar Sesión"
5. Verify you're redirected to the dashboard

**If login fails:**
- Open Browser DevTools (F12) → Console
- Look for network errors or fetch failures
- Verify `NEXT_PUBLIC_BACKEND_URL` is set correctly
- Check that both servers are running

### Test 5: Get Available Cities (API)

```bash
curl http://localhost:3001/api/data/ciudades
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {"id_ciudad": 1, "nombre": "Medellín", "departamento": "Antioquia"},
    {"id_ciudad": 2, "nombre": "Bogotá", "departamento": "Cundinamarca"},
    ...
  ]
}
```

### Test 6: Get User Roles (API)

```bash
curl http://localhost:3001/api/data/tipos-roles
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {"id_rol": 1, "nombre": "PASAJERO"},
    {"id_rol": 2, "nombre": "CONDUCTOR"},
    {"id_rol": 3, "nombre": "ADMIN"}
  ]
}
```

---

## 📊 API Endpoints Summary

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/health` | Test backend ↔ Oracle connection |
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/data/ciudades` | Get list of cities |
| GET | `/api/data/tipos-roles` | Get user roles |

---

## 🔐 Authentication Flow

### Backend Session Management

When a user logs in:

1. **Frontend** sends credentials to `POST /api/auth/login`
2. **Backend** validates against Oracle database
3. **Backend** returns user data (no tokens, stateless API)
4. **Frontend** stores session in HTTP-only cookie via `setSessionCookie()`
5. **Frontend** redirects to dashboard

**Key Files:**
- `frontend/app/actions/auth.ts` - Server actions that call backend
- `backend/index.ts` - API endpoints that query Oracle
- `backend/lib/db.ts` - Database connection pooling

---

## 🐛 Troubleshooting

### Error: "Backend no puede conectar a Oracle"

**Symptoms:** `/api/health` returns 500 error

**Solutions:**
1. Verify Oracle is running:
   ```bash
   sqlplus C##PPI/1023@localhost:1521/xe
   ```
2. Check `.env` credentials are correct
3. Check backend console logs for detailed error
4. Ensure database user C##PPI has proper permissions

### Error: "NEXT_PUBLIC_BACKEND_URL is not defined"

**Symptoms:** Frontend can't connect to backend

**Solutions:**
1. Verify `frontend/.env.local` includes:
   ```env
   NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
   ```
2. Restart frontend development server after changing `.env.local`
3. Clear browser cache (Ctrl+Shift+Delete)

### Error: "CORS policy: Cross-Origin Request Blocked"

**Symptoms:** Browser console shows CORS error

**Solutions:**
1. Verify backend `.env` has:
   ```env
   FRONTEND_URL=http://localhost:3000
   ```
2. Verify both servers use correct ports (frontend 3000, backend 3001)
3. Clear browser cache and restart both servers

### Error: "Cannot find module 'oracledb'"

**Symptoms:** Backend fails to start

**Solutions:**
1. Install backend dependencies:
   ```bash
   cd car4you/backend
   npm install
   ```
2. Verify `node_modules` folder exists
3. Try clearing cache:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

---

## 📁 Project Structure

```
car4you/
├── frontend/
│   ├── .env.local              ← Frontend config (NEXT_PUBLIC_BACKEND_URL)
│   ├── app/
│   │   ├── actions/
│   │   │   └── auth.ts         ← Server actions (calls backend API)
│   │   ├── login/
│   │   ├── register/
│   │   └── dashboard/
│   └── package.json
│
├── backend/
│   ├── .env                    ← Backend config (DB credentials, ports)
│   ├── index.ts                ← Express server & API endpoints
│   ├── lib/
│   │   └── db.ts               ← Oracle connection pooling
│   ├── package.json
│   └── SETUP_COMPLETE.md       ← This file
│
└── SETUP_COMPLETE.md           ← This file
```

---

## 🎯 Next Steps

1. **Install dependencies** in both frontend and backend
2. **Verify Oracle is running** with test credentials
3. **Start backend server** - verify `/api/health` works
4. **Start frontend server** - verify it can reach backend
5. **Test login flow** using the testing steps above
6. **Monitor logs** in both terminal windows for any errors

---

## 💡 Key Concepts

### Why Thin Mode?
- ✅ No native compilation needed
- ✅ No Oracle Client installation required
- ✅ Pure Node.js dependency
- ✅ Simpler deployment

### Why Backend API?
- ✅ Credentials kept secure (not exposed to client)
- ✅ Database queries on server (better control)
- ✅ CORS protection (controlled requests)
- ✅ Can scale independently
- ✅ Same codebase pattern as production apps

### SQL Syntax Changes (vs PostgreSQL)
- `$1, $2` → `:1, :2` (parameter placeholders)
- `LIMIT/OFFSET` → `OFFSET...FETCH NEXT` (pagination)
- `NOW()` → `SYSDATE` (current timestamp)
- `SERIAL` → `NUMBER` with sequences (auto-increment)

---

## 📞 Support

If you encounter issues:

1. Check the **Troubleshooting** section above
2. Review backend console output for error messages
3. Use the **Testing** section to isolate which component fails
4. Verify environment variables are set correctly
5. Ensure both servers are running simultaneously

**Happy coding! 🚀**
