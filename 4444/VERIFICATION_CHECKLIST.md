# Car4You - Verification Checklist

Use this checklist to verify that all components of your application are properly configured and working.

---

## ✅ Pre-Setup Verification

### Oracle Database
- [ ] Oracle Database is running on `localhost:1521/xe`
- [ ] Can connect with: `sqlplus C##PPI/1023@localhost:1521/xe`
- [ ] Tables are created: `usuarios`, `tipos_roles`, `ciudades`
- [ ] Has at least one role: `SELECT * FROM tipos_roles;`

### Node.js
- [ ] Node.js version 18+ is installed: `node --version`
- [ ] npm is available: `npm --version`

---

## 📦 Dependency Installation

### Backend Dependencies
- [ ] `cd car4you/backend` succeeded
- [ ] `npm install` completed without errors
- [ ] `node_modules` folder exists in backend
- [ ] `package.json` has these key deps:
  - [ ] `express` ✓
  - [ ] `cors` ✓
  - [ ] `oracledb@6.3.0` ✓
  - [ ] `bcryptjs` ✓
  - [ ] `dotenv` ✓

### Frontend Dependencies
- [ ] `cd car4you/frontend` succeeded
- [ ] `npm install` completed without errors
- [ ] `node_modules` folder exists in frontend

---

## 🔧 Configuration Files

### Backend `.env` File
**Location:** `car4you/backend/.env`

- [ ] File exists
- [ ] Contains `DB_USER=C##PPI`
- [ ] Contains `DB_PASSWORD=1023`
- [ ] Contains `DB_CONNECTION_STRING=localhost:1521/xe`
- [ ] Contains `BACKEND_PORT=3001`
- [ ] Contains `FRONTEND_URL=http://localhost:3000`
- [ ] Contains `NODE_ENV=development`

### Frontend `.env.local` File
**Location:** `car4you/frontend/.env.local`

- [ ] File exists
- [ ] Contains `NEXT_PUBLIC_BACKEND_URL=http://localhost:3001`
- [ ] Contains `NEXT_PUBLIC_APP_URL=http://localhost:3000`
- [ ] Contains `NODE_ENV=development`
- [ ] Does NOT contain `DB_USER` or `DB_PASSWORD` (these are server-side only now)

---

## 🚀 Server Startup

### Backend Server

In Terminal 1, run:
```bash
cd car4you/backend
npm run dev
```

Verify:
- [ ] Command runs without immediate errors
- [ ] Console shows: `✅ Connected to Oracle pool`
- [ ] Console shows: `📡 Servidor ejecutándose en: http://localhost:3001`
- [ ] Console shows: `✅ Prueba la conexión en: http://localhost:3001/api/health`
- [ ] Console shows CORS enabled for: `http://localhost:3000`
- [ ] Server is ready and listening on port 3001

### Frontend Server

In Terminal 2, run:
```bash
cd car4you/frontend
npm run dev
```

Verify:
- [ ] Command runs without immediate errors
- [ ] Console shows: `ready - started server on http://localhost:3000`
- [ ] Frontend is running on port 3000

---

## 🧪 API Health Check

Test backend connectivity to Oracle:

```bash
curl http://localhost:3001/api/health
```

Verify response:
- [ ] Response code is 200
- [ ] JSON contains: `"success": true`
- [ ] JSON contains: `"message": "Backend conectado a Oracle correctamente"`
- [ ] JSON contains: `"timestamp": "2026-05-18T..."`

**If this fails:**
- [ ] Check backend console for error messages
- [ ] Verify Oracle is running: `sqlplus C##PPI/1023@localhost:1521/xe`
- [ ] Verify backend `.env` credentials are correct

---

## 📝 Data API Endpoints

### Test Cities Endpoint

```bash
curl http://localhost:3001/api/data/ciudades
```

Verify response:
- [ ] Response code is 200
- [ ] JSON contains: `"success": true`
- [ ] JSON contains: `"data": [ ... ]` with cities array
- [ ] Array has at least one city object with `id_ciudad`, `nombre`, `departamento`

### Test Roles Endpoint

```bash
curl http://localhost:3001/api/data/tipos-roles
```

Verify response:
- [ ] Response code is 200
- [ ] JSON contains: `"success": true`
- [ ] JSON contains: `"data": [ ... ]` with roles
- [ ] Array includes at least: PASAJERO, CONDUCTOR, ADMIN roles

---

## 🔐 Authentication Flow

### Test Registration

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

Verify response:
- [ ] Response code is 201
- [ ] JSON contains: `"success": true`
- [ ] JSON contains: `"message": "Usuario registrado exitosamente"`
- [ ] JSON contains: `"user"` object with `id`, `nombre`, `correo`, `id_rol`

### Test Login (API)

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "correo": "test@example.com",
    "contrasena": "password123"
  }'
```

Verify response:
- [ ] Response code is 200
- [ ] JSON contains: `"success": true`
- [ ] JSON contains: `"message": "Inicio de sesión exitoso"`
- [ ] JSON contains: `"user"` object with `id`, `nombre`, `correo`, `rol`

### Test Login (Web Browser)

1. [ ] Open browser to `http://localhost:3000/login`
2. [ ] Page loads without errors
3. [ ] Can see "Iniciar Sesión" form
4. [ ] Enter email: `test@example.com`
5. [ ] Enter password: `password123`
6. [ ] Click "Iniciar Sesión"
7. [ ] Page redirects to dashboard/home
8. [ ] Browser console has no errors
9. [ ] Session cookie is set (inspect cookies in DevTools)

---

## 🐛 Error Diagnosis

If any test fails, check these in order:

### Backend Console Errors
- [ ] No TypeScript compilation errors
- [ ] No "Cannot find module" errors
- [ ] No Oracle connection pool errors
- [ ] No CORS errors

### Frontend Console Errors (Browser DevTools)
- [ ] F12 → Console tab
- [ ] No red error messages
- [ ] No "fetch failed" errors
- [ ] No "CORS" errors
- [ ] No "undefined" reference errors

### Network Inspection (Browser DevTools)
- [ ] F12 → Network tab
- [ ] Reload page
- [ ] Check XHR/Fetch requests
- [ ] All requests to `http://localhost:3001` should succeed (200 status)
- [ ] Look for failed requests (red text)

### Oracle Connection Test
```bash
sqlplus C##PPI/1023@localhost:1521/xe
SQL> SELECT COUNT(*) FROM usuarios;
SQL> EXIT;
```

- [ ] Connection succeeds
- [ ] Can query usuarios table
- [ ] Returns count of users

---

## 🎯 Final Verification

Once all above checks pass:

- [ ] User can register at `http://localhost:3000/login`
- [ ] User can login with their credentials
- [ ] Dashboard loads after successful login
- [ ] Can navigate between pages without errors
- [ ] No browser console errors during normal usage
- [ ] Backend console shows queries being executed
- [ ] New user data appears in Oracle: `SELECT * FROM usuarios;`

---

## ✨ System is Ready When

✅ All items in this checklist are marked complete
✅ No errors in either backend or frontend console
✅ Can successfully register and login
✅ `/api/health` returns success
✅ Both servers running simultaneously without issues

---

## 📞 If Something Fails

1. **Read the error message carefully** - it usually tells you what's wrong
2. **Check the section above** corresponding to where it failed
3. **Check backend console first** - API errors will be visible there
4. **Check browser DevTools** - Network tab shows which API calls are failing
5. **See SETUP_COMPLETE.md** "Troubleshooting" section for common issues
6. **Verify environment variables** are set correctly
7. **Restart both servers** after changing environment variables

---

**When you have all checks passing, your Car4You app is 100% functional! 🚀**
