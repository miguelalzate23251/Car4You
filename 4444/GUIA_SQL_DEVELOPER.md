# 📋 Guía: Configurar Car4You en SQL Developer (MANUAL)

## 🎯 Objetivo
Crear todas las tablas, secuencias y datos de prueba en Oracle para tu aplicación Car4You.

---

## 📝 PASO 1: Abre SQL Developer

1. Abre **Oracle SQL Developer** en tu computadora
2. En el panel izquierdo, busca tu conexión **C##PPI**
3. Haz doble clic para conectarte (si aún no estás conectado)

---

## ✏️ PASO 2: Copia el Script SQL

1. Ve a tu proyecto: `C:\Users\ma220\PPI_nextJs\car4you\frontend\`
2. Abre el archivo: **`SQL_SETUP_ORACLE.sql`**
3. **Copia todo el contenido** (Ctrl + A, Ctrl + C)

---

## 🚀 PASO 3: Pega en SQL Developer

1. En SQL Developer, en el menú superior, haz clic en **File → New**
2. Selecciona **SQL File**
3. Se abrirá una ventana vacía en blanco
4. **Pega todo el contenido** (Ctrl + V)

O más fácil:

1. En SQL Developer, en el panel central, tienes un área de "SQL Editor"
2. Simplemente **pega el contenido aquí**

---

## ⚡ PASO 4: Ejecuta el Script

**OPCIÓN A: Ejecutar todo de una vez**
1. Presiona **Ctrl + Enter** (o F5)
2. Verás en la parte inferior un panel de "Script Output"

**OPCIÓN B: Ejecutar paso a paso (Recomendado para ver errores)**
1. Selecciona una sección del código
2. Presiona **Ctrl + Enter**
3. Verifica que no haya errores en el panel inferior

---

## ✅ PASO 5: Verifica que Todo Funcionó

Ejecuta estas consultas para confirmar:

### Verificación 1: Ver todas las tablas creadas
```sql
SELECT table_name FROM user_tables ORDER BY table_name;
```

**Deberías ver estas 13 tablas:**
- CALIFICACIONES
- CIUDADES
- ESTADOS_PAGO
- ESTADOS_RESERVA
- ESTADOS_VIAJE
- MARCAS_VEHICULOS
- METODOS_PAGO
- PAGOS
- RESERVAS
- TIPOS_ROLES
- USUARIOS
- VEHICULOS
- VIAJES

### Verificación 2: Ver usuarios de prueba creados
```sql
SELECT id_usuario, nombre, correo, id_rol 
FROM USUARIOS;
```

**Deberías ver 3 usuarios:**
1. Juan Pérez (juan@example.com) - PASAJERO
2. Carlos López (carlos@example.com) - CONDUCTOR
3. Admin Sistema (admin@example.com) - ADMIN

### Verificación 3: Ver vehículos
```sql
SELECT v.id_vehiculo, v.placa, v.marca, u.nombre as conductor
FROM VEHICULOS v
JOIN USUARIOS u ON v.id_conductor = u.id_usuario;
```

**Deberías ver:**
- Placa: ABC123, Marca: Toyota, Conductor: Carlos López

### Verificación 4: Ver ciudades
```sql
SELECT * FROM CIUDADES;
```

**Deberías ver:**
- Medellín (Antioquia)
- Bogotá (Cundinamarca)
- Cali (Valle del Cauca)

---

## 🧪 PASO 6: Prueba la Conexión desde Next.js

Ahora que tienes los datos en Oracle, prueba que tu aplicación se conecte:

1. En terminal, ve a tu proyecto:
   ```bash
   cd C:\Users\ma220\PPI_nextJs\car4you\frontend
   ```

2. Si aún no instalaste dependencias:
   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

4. Abre el navegador en: `http://localhost:3000`

5. Intenta hacer **login** con:
   - **Email:** `juan@example.com`
   - **Contraseña:** `password123`

---

## ⚠️ Si Ves Errores

### Error: "ORA-00942: table or view does not exist"
**Solución:**
- Verifica que ejecutaste TODO el script sin interrupciones
- Ejecuta nuevamente la verificación 1 (listar tablas)

### Error: "ORA-00001: unique constraint violated"
**Solución:**
- Significa que ya existen datos (tablas ya creadas)
- Descomenta las líneas de DROP al inicio del script y ejecuta de nuevo

### Error: "Cannot read property 'rows' of undefined"
**Solución:**
- La consulta SQL tiene algún error
- Revisa los logs en SQL Developer

### Error: "Credenciales inválidas"
**Solución:**
- El usuario fue creado con contraseña hasheada: `password123`
- Si quieres otra contraseña, genera el hash con bcrypt

---

## 🔐 GENERAR CONTRASEÑAS HASHEADAS CON BCRYPT

Si quieres crear más usuarios de prueba con contraseñas personalizadas:

**En Node.js:**
```bash
node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('tu_password_aqui', 10));"
```

**O en tu aplicación (en una ruta temporal):**
```typescript
import bcrypt from 'bcryptjs';

const password = "mi_contraseña";
const hash = await bcrypt.hash(password, 10);
console.log(hash);
```

Luego usa ese hash en:
```sql
INSERT INTO USUARIOS (id_usuario, nombre, correo, contrasena, id_rol, ...)
VALUES (seq_usuarios.NEXTVAL, 'Mi Usuario', 'mi@email.com', 'HASH_AQUI', 1, ...);
COMMIT;
```

---

## 📊 ESTRUCTURA DE DATOS CREADA

```
┌─────────────────────────────────────────────┐
│         TABLAS CATÁLOGO (Estáticas)         │
├─────────────────────────────────────────────┤
│ • TIPOS_ROLES (ADMIN, CONDUCTOR, PASAJERO)  │
│ • CIUDADES (Medellín, Bogotá, Cali)         │
│ • ESTADOS_VIAJE (PENDIENTE, ACTIVO, etc)    │
│ • ESTADOS_RESERVA (RESERVADA, COMPLETADA)   │
│ • ESTADOS_PAGO (PENDIENTE, COMPLETADO)      │
│ • MARCAS_VEHICULOS (Toyota, Chevrolet, etc) │
│ • METODOS_PAGO (Tarjeta, Billetera, etc)    │
└─────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────┐
│       TABLAS PRINCIPALES (Dinámicas)        │
├─────────────────────────────────────────────┤
│ • USUARIOS (Pasajeros, Conductores)         │
│ • VEHICULOS (Autos registrados)             │
│ • VIAJES (Solicitudes de viaje)             │
│ • RESERVAS (Reservas de viajes)             │
│ • PAGOS (Transacciones)                     │
│ • CALIFICACIONES (Reviews)                  │
└─────────────────────────────────────────────┘
```

---

## 🎯 DATOS DE PRUEBA LISTOS

### Usuario Pasajero
```
Email: juan@example.com
Contraseña: password123
Rol: PASAJERO
```

### Usuario Conductor
```
Email: carlos@example.com
Contraseña: password123
Rol: CONDUCTOR
Vehículo: Toyota Corolla (Placa: ABC123)
```

### Usuario Admin
```
Email: admin@example.com
Contraseña: password123
Rol: ADMIN
```

---

## 📋 CHECKLIST FINAL

- [ ] ✅ Copiaste el archivo SQL_SETUP_ORACLE.sql
- [ ] ✅ Abriste SQL Developer y conectaste con C##PPI
- [ ] ✅ Pegaste el script en SQL Editor
- [ ] ✅ Ejecutaste el script (Ctrl + Enter)
- [ ] ✅ Verificaste las 13 tablas (query de verificación 1)
- [ ] ✅ Verificaste los 3 usuarios de prueba (query de verificación 2)
- [ ] ✅ Iniciaste `npm run dev`
- [ ] ✅ Probaste login con juan@example.com / password123
- [ ] ✅ ¡Listo para desarrollar! 🚀

---

## 💡 PRÓXIMOS PASOS EN TU APP

Ahora que tienes:
1. ✅ Base de datos Oracle configurada
2. ✅ Tablas creadas
3. ✅ Datos de prueba insertados
4. ✅ Conexión Next.js → Oracle lista

Puedes:
- 🔐 Completa el flujo de autenticación
- 🗂️ Implementa CRUD para viajes
- 💳 Integra pagos
- ⭐ Agrega calificaciones

---

## 🆘 NECESITAS AYUDA?

Si tienes errores:

1. **Copia el mensaje de error exacto**
2. **Comparte una screenshot**
3. Te ayudaré a corregirlo

¡Éxito! 🎉
