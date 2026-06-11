# 🚀 Instrucciones de Ejecución - Base de Datos Car4You

## ✨ Resumen Rápido

Scripts SQL listos para ejecutar en SQL Developer:

> **Atajo (reset limpio para demo):** abre `00_EJECUTAR_TODO.sql` y pulsa
> **Run Script (F5)**. Ejecuta `01 → 05 → 06 → 07` en orden y muestra un
> conteo de filas al final. Requiere que las tablas ya existan (`02` y `03`).

| Script | Descripción | Recomendado |
|--------|-------------|-------------|
| `00_EJECUTAR_TODO.sql` | Master: reset limpio + datos + mejoras (un solo F5) | 🚀 |
| `01_LIMPIAR_TABLAS.sql` | Vacía todas las tablas (mantiene estructura) | ⭐ |
| `02_CREAR_TABLAS.sql` | Crea las 17 tablas del sistema | ⭐⭐ |
| `03_CREAR_INDICES.sql` | Crea 45+ índices para optimización | ⭐⭐ |
| `04_ESQUEMA_BDATOS.sql` | Documentación y diagramas | 📋 |
| `05_DATOS_INICIALES.sql` | Inserta valores en catálogos | ✅ |
| `06_DATOS_PRUEBA_COMPLETO.sql` | Datos de prueba realistas (requiere `05` antes) — **canónico** | 🧪 |
| `07_MEJORAS_ESQUEMA.sql` | IDs automáticos (secuencia+trigger), FKs, CHECKs, quita índices duplicados. Idempotente. | 🔧 |

> ⚠️ Existe también `06_DATOS_PRUEBA_ESTRUCTURA_ACTUAL.sql`, pero está
> **OBSOLETO** (usa columnas antiguas que ya no existen). No lo ejecutes; usa
> `06_DATOS_PRUEBA_COMPLETO.sql`.

---

## 🎯 Escenarios de Uso

### Escenario 1: Empezar desde Cero (Recomendado)
**Situación:** No tienes nada creado aún

**Pasos:**
```
1️⃣  Ejecuta: 02_CREAR_TABLAS.sql
    → Crea todas las 17 tablas con estructura completa

2️⃣  Ejecuta: 03_CREAR_INDICES.sql
    → Agrega índices para optimizar búsquedas

3️⃣  Ejecuta: 05_DATOS_INICIALES.sql
    → Llena los catálogos (tipos de roles, ciudades, marcas, métodos de pago, etc)

4️⃣  (Opcional) Ejecuta: 04_ESQUEMA_BDATOS.sql
    → Revisa la documentación del esquema creado
```

**Tiempo total:** ~10-15 segundos

---

### Escenario 2: Limpiar Datos Existentes
**Situación:** Ya tienes las tablas pero quieres borrar todos los datos

**Pasos:**
```
1️⃣  Ejecuta: 01_LIMPIAR_TABLAS.sql
    → Borra TODOS los registros de todas las tablas
    → Las tablas quedan vacías pero existen

2️⃣  (Opcional) Ejecuta: 05_DATOS_INICIALES.sql
    → Reinserta los valores iniciales en catálogos
```

**Tiempo total:** ~5 segundos

---

### Escenario 3: Reemplazar Completamente (Nuclear)
**Situación:** Quieres empezar totalmente de cero, sin nada previo

**Pasos:**
```
1️⃣  Ejecuta: 01_LIMPIAR_TABLAS.sql
    → Borra todos los datos

2️⃣  Ejecuta ESTE comando manualmente (DANGER ZONE):
    
    DROP TABLE AUDITORIA_SOLICITUDES_ROL CASCADE CONSTRAINTS;
    DROP TABLE AUDITORIA_USUARIOS CASCADE CONSTRAINTS;
    DROP TABLE CALIFICACIONES CASCADE CONSTRAINTS;
    DROP TABLE PAGOS CASCADE CONSTRAINTS;
    DROP TABLE RESERVAS CASCADE CONSTRAINTS;
    DROP TABLE VIAJES CASCADE CONSTRAINTS;
    DROP TABLE DOCUMENTOS_USUARIO CASCADE CONSTRAINTS;
    DROP TABLE VEHICULOS CASCADE CONSTRAINTS;
    DROP TABLE SOLICITUDES_CAMBIO_ROL CASCADE CONSTRAINTS;
    DROP TABLE USUARIOS CASCADE CONSTRAINTS;
    DROP TABLE CIUDADES CASCADE CONSTRAINTS;
    DROP TABLE MARCAS_VEHICULOS CASCADE CONSTRAINTS;
    DROP TABLE METODOS_PAGO CASCADE CONSTRAINTS;
    DROP TABLE ESTADOS_PAGO CASCADE CONSTRAINTS;
    DROP TABLE ESTADOS_RESERVA CASCADE CONSTRAINTS;
    DROP TABLE ESTADOS_VIAJE CASCADE CONSTRAINTS;
    DROP TABLE TIPOS_ROLES CASCADE CONSTRAINTS;
    COMMIT;

3️⃣  Ejecuta: 02_CREAR_TABLAS.sql
    → Crea todo limpio y nuevo

4️⃣  Ejecuta: 03_CREAR_INDICES.sql
    → Agrega índices

5️⃣  Ejecuta: 05_DATOS_INICIALES.sql
    → Llena catálogos iniciales
```

**Tiempo total:** ~15 segundos

---

## 📝 Pasos Detallados en SQL Developer

### Paso 1: Abre el Script
```
1. En SQL Developer, click en: File → Open
2. Navega a la carpeta: C:\Users\ma220\PPI_nextJs\car4you\backend\sql\
3. Selecciona el script que vas a ejecutar (ej: 02_CREAR_TABLAS.sql)
4. Click en "Open"
```

### Paso 2: Conecta a la Base de Datos
```
1. En el panel izquierdo, asegúrate de estar conectado
2. Haz doble-click en tu conexión si no lo estás
3. Ingresa tu usuario y contraseña
```

### Paso 3: Ejecuta el Script
```
Opción A - Ejecutar Todo:
  • Presiona: Ctrl + Enter (o F5)
  • O click en: Run → Run Script
  
Opción B - Ejecutar Línea por Línea:
  • Coloca el cursor en la línea
  • Presiona: Ctrl + Enter
```

### Paso 4: Verifica el Resultado
```
1. Mira la pestaña "Script Output" abajo
2. Busca el mensaje al final: "...exitosamente"
3. Si ves ese mensaje: ✅ Todo bien
4. Si ves error: ❌ Revisa el mensaje de error
```

---

## 🔍 Cómo Verificar que Todo Funcionó

### Verificación Rápida en SQL Developer

**Ver todas las tablas creadas:**
```sql
SELECT table_name 
FROM user_tables 
WHERE table_name IN (
  'TIPOS_ROLES', 'USUARIOS', 'VIAJES', 'RESERVAS', 
  'PAGOS', 'CIUDADES', 'MARCAS_VEHICULOS'
)
ORDER BY table_name;
```

**Ver cantidad de datos en cada tabla:**
```sql
SELECT 
  table_name,
  num_rows as REGISTROS
FROM user_tables
WHERE table_name IN (
  'TIPOS_ROLES', 'CIUDADES', 'MARCAS_VEHICULOS', 
  'METODOS_PAGO', 'USUARIOS'
)
ORDER BY table_name;
```

**Ver índices creados:**
```sql
SELECT 
  index_name,
  table_name,
  uniqueness
FROM user_indexes
WHERE table_name IN (
  'USUARIOS', 'VIAJES', 'RESERVAS', 'PAGOS'
)
ORDER BY table_name, index_name;
```

---

## 📊 Datos Iniciales que se Insertan

Cuando ejecutas `05_DATOS_INICIALES.sql`, se crean automáticamente:

### Tipos de Roles (3)
- ✅ Pasajero
- ✅ Conductor  
- ✅ Administrador

### Estados de Viaje (4)
- ✅ Programado
- ✅ En Curso
- ✅ Completado
- ✅ Cancelado

### Estados de Reserva (5)
- ✅ Pendiente
- ✅ Confirmada
- ✅ Rechazada
- ✅ Cancelada
- ✅ Completada

### Métodos de Pago (5)
- ✅ Tarjeta de Crédito
- ✅ Tarjeta de Débito
- ✅ Billetera Digital
- ✅ Transferencia Bancaria
- ✅ Efectivo

### Marcas de Vehículos (15)
- ✅ Toyota, Honda, Chevrolet, Ford, Hyundai, Kia
- ✅ Renault, Volkswagen, BMW, Mercedes-Benz
- ✅ Nissan, Mazda, Suzuki, Fiat, Peugeot

### Ciudades principales de Colombia (15)
- ✅ Medellín, Bogotá, Cali, Barranquilla, Cartagena
- ✅ Bucaramanga, Santa Marta, Pereira, Manizales, Armenia
- ✅ Ibagué, Cúcuta, Valledupar, Montería, Villavicencio

---

## ⚠️ Advertencias Importantes

### 🛑 NUNCA hagas esto sin querer:
```sql
DROP TABLE USUARIOS;  -- ❌ BORRA TODO, NO LO HAGAS
DELETE FROM USUARIOS; -- ❌ Borra sin posibilidad de recovery
```

### ✅ En su lugar usa:
```sql
TRUNCATE TABLE USUARIOS;  -- ✅ Borra datos, mantiene estructura
ROLLBACK;                  -- ✅ Deshace cambios recientes
```

### 🔐 Backup antes de cambios importantes:
```sql
-- Haz un COMMIT después de cada operación exitosa
COMMIT;
```

---

## ❌ Errores Comunes y Soluciones

### Error 1: "ORA-00955: nombre ya existe"
**Causa:** Las tablas ya existen
**Solución:** Ejecuta primero `01_LIMPIAR_TABLAS.sql` o `DROP TABLE`

### Error 2: "ORA-02291: integridad referencial violada"
**Causa:** Intentaste insertar datos sin que existan las tablas padre
**Solución:** Ejecuta los scripts en el orden correcto

### Error 3: "ORA-00600: error interno"
**Causa:** Problema con la base de datos
**Solución:** 
- Reconecta a la base de datos
- Cierra y abre SQL Developer
- Contacta al administrador de BD

### Error 4: "No hay conexión a base de datos"
**Causa:** No estás conectado
**Solución:** 
- En el panel izquierdo, haz doble-click en tu conexión
- Ingresa usuario y contraseña

---

## 📞 Resumen de Archivos

```
C:\Users\ma220\PPI_nextJs\car4you\backend\sql\
├── 01_LIMPIAR_TABLAS.sql        ← Borra todos los datos
├── 02_CREAR_TABLAS.sql          ← Crea las 17 tablas
├── 03_CREAR_INDICES.sql         ← Crea índices de performance
├── 04_ESQUEMA_BDATOS.sql        ← Documentación
├── 05_DATOS_INICIALES.sql       ← Inserta catálogos
├── README.md                      ← Documentación completa
└── INSTRUCCIONES_EJECUCION.md   ← Este archivo
```

---

## ✅ Checklist Final

- [ ] He abierto SQL Developer
- [ ] He conectado a mi base de datos
- [ ] He ejecutado `02_CREAR_TABLAS.sql` exitosamente
- [ ] He ejecutado `03_CREAR_INDICES.sql` exitosamente
- [ ] He ejecutado `05_DATOS_INICIALES.sql` exitosamente
- [ ] He verificado que todas las tablas existen
- [ ] He verificado que los datos iniciales se insertaron
- [ ] Mi base de datos está lista para producción ✅

---

## 🎉 ¡Listo!

Tu base de datos Car4You está completamente configurada y lista para usar.

**Próximos pasos:**
1. ✅ Backend: Conectar tu API a esta BD
2. ✅ Frontend: Usar el schema documentado
3. ✅ Testing: Verificar relaciones y constraints
4. ✅ Deployment: Llevar a producción

¡Éxito con tu proyecto Car4You! 🚗
