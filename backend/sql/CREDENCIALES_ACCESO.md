# 🔐 Credenciales de Acceso - Car4You

## ⚠️ Importante
Estas credenciales son **SOLO PARA TESTING Y DESARROLLO**. Cuando pases a producción, debes:
- Cambiar todas las contraseñas
- Usar contraseñas hasheadas (bcrypt, Argon2, etc)
- Implementar autenticación segura

---

## 📱 Acceso al Frontend

### 1️⃣ Pasajero (Usuario que busca viajes)
```
Correo:        juan@email.com
Contraseña:    password123
ID Usuario:    1
Nombre:        Juan Pérez
```
**Roles disponibles:**
- Ver viajes disponibles
- Hacer reservas
- Realizar pagos
- Calificar conductores

---

### 2️⃣ Conductor (Usuario que ofrece viajes)
```
Correo:        carlos@email.com
Contraseña:    password123
ID Usuario:    4
Nombre:        Carlos López
```
**Roles disponibles:**
- Crear/publicar viajes
- Ver reservas de pasajeros
- Aceptar/rechazar reservas
- Recibir pagos
- Calificar pasajeros

---

### 3️⃣ Administrador (Control total del sistema)
```
Correo:        admin@email.com
Contraseña:    admin123
ID Usuario:    7
Nombre:        Admin Sistema
```
**Permisos:**
- Ver todos los usuarios
- Ver todos los viajes
- Gestionar reportes
- Administrar la plataforma

---

## 👥 Usuarios Adicionales de Prueba

### Pasajeros
| Correo | Contraseña | Nombre |
|--------|-----------|--------|
| maria@email.com | password123 | María García |
| laura@email.com | password123 | Laura Martínez |

### Conductores
| Correo | Contraseña | Nombre |
|--------|-----------|--------|
| roberto@email.com | password123 | Roberto Sánchez |
| andrea@email.com | password123 | Andrea Ruiz |

---

## 📊 Datos de Prueba Incluidos

### Viajes Disponibles
- **Viaje 1:** Medellín → Bogotá (Carlos López)
  - Precio: $85,000
  - Cupos disponibles: 3
  - Fecha: 2026-06-10

- **Viaje 2:** Medellín → Cali (Roberto Sánchez)
  - Precio: $95,000
  - Cupos disponibles: 2
  - Fecha: 2026-06-10

- **Viaje 3:** Bogotá → Medellín (Andrea Ruiz)
  - Precio: $85,000
  - Cupos disponibles: 4
  - Fecha: 2026-06-11

- **Viaje 4:** Cali → Bogotá (Carlos López)
  - Precio: $90,000
  - Cupos disponibles: 3
  - Fecha: 2026-06-12

### Reservas Confirmadas
- Juan Pérez reservó Viaje 1 (pagado)
- María García + Laura Martínez reservaron Viaje 2 (pagado)
- Juan Pérez reservó Viaje 4 (pagado)

### Calificaciones
- Conductores tienen calificación 4.6 - 4.9
- Pasajeros tienen calificación 4.7 - 4.9

---

## 🔧 Cómo Usar en el Frontend

### Para Login
1. Ve a `http://localhost:3000/login`
2. Ingresa correo y contraseña de arriba
3. El sistema validará contra la base de datos

### Para Pruebas
- **Como Pasajero:** Busca viajes, haz reservas, paga
- **Como Conductor:** Crea viajes, ve reservas, confirma pasajeros
- **Como Admin:** Accede al dashboard administrativo

---

## 🚨 Antes de Usar

Asegúrate de haber ejecutado los scripts en este orden:

```sql
1. 02_CREAR_TABLAS.sql          ← Crea la estructura
2. 03_CREAR_INDICES.sql         ← Optimiza búsquedas
3. 05_DATOS_INICIALES.sql       ← Catálogos básicos
4. 06_DATOS_PRUEBA_COMPLETO.sql ← Los datos de prueba (ESTE)
```

---

## ✅ Verificar que Todo Funcionó

Ejecuta en SQL Developer:

```sql
-- Ver usuarios creados
SELECT * FROM USUARIOS;

-- Ver viajes disponibles
SELECT id_viaje, nombre AS conductor, precio, cupos_disponibles 
FROM VIAJES v
JOIN USUARIOS u ON v.id_conductor = u.id_usuario;

-- Ver reservas
SELECT * FROM RESERVAS;

-- Ver pagos
SELECT * FROM PAGOS;
```

---

## 🔐 Seguridad en Desarrollo

Para desarrollo local, está bien usar contraseñas simples. Pero **NUNCA** hagas esto en producción:

❌ Contraseñas en texto plano
❌ Credenciales en código
❌ Sin encriptación
❌ Sin validación de permisos

✅ Hash de contraseñas (bcrypt)
✅ JWT o Sessions seguros
✅ HTTPS obligatorio
✅ Validación en backend
✅ Rate limiting
✅ Logout después de inactividad

---

## 🆘 Problemas Comunes

### "Usuario no encontrado"
- Verifica que ejecutaste `06_DATOS_PRUEBA_COMPLETO.sql`
- Verifica el correo exacto (incluidas mayúsculas/espacios)

### "Contraseña incorrecta"
- La contraseña está en texto plano en la BD (solo para desarrollo)
- Asegúrate de escribir exactamente como está arriba

### "Tabla no existe"
- Ejecuta `02_CREAR_TABLAS.sql` primero

---

## 📝 Notas Finales

- Estos datos son ficticios
- Úsalos solo para testing
- Elimina datos sensibles antes de producción
- Implementa autenticación real (OAuth, JWT, etc)
- Haz backups regularmente

¡Listo para empezar a probar! 🚀
