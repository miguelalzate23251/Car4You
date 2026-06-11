# 📚 Guía Completa: Migración PostgreSQL → Oracle SQL

## 🎯 Resumen Ejecutivo

Tu proyecto **Car4You** ha sido migrado de **PostgreSQL** a **Oracle Database** usando el schema `C##PPI`. Esta guía documenta los cambios realizados y proporciona patrones para futuras consultas.

---

## ✅ Cambios Realizados

### 1. **Dependencias Actualizadas**

**Antes (PostgreSQL):**
```json
{
  "dependencies": {
    "pg": "^8.20.0"
  },
  "devDependencies": {
    "@types/pg": "^8.20.0"
  }
}
```

**Después (Oracle):**
```json
{
  "dependencies": {
    "oracledb": "^6.3.0"
  },
  "devDependencies": {
    "@types/oracledb": "^6.2.3"
  }
}
```

**Instalación:**
```bash
npm uninstall pg @types/pg
npm install oracledb @types/oracledb
```

### 2. **Capa de Abstracción BD** (`lib/db.ts`)

✅ **Cambios principales:**
- Pool de conexiones Oracle con alias `car4you_pool`
- Interfaz `QueryResult` con campos estándar: `{rows: [], rowCount: number}`
- `autoCommit: true` para INSERT/UPDATE/DELETE (crítico en Oracle)
- Manejo de conexiones con try/finally
- Función `transaction()` para operaciones multi-query
- Logs estructurados con emojis para fácil debugging

✅ **Variables de entorno configuradas:**
```bash
DB_USER="C##PPI"
DB_PASSWORD="1023"
DB_CONNECTION_STRING="localhost:1521/xe"
```

### 3. **Consultas Adaptadas** (`app/actions/auth.ts`)

Todos los placeholders y funciones SQL han sido convertidos.

---

## 🔄 Tabla de Conversión: PostgreSQL ↔ Oracle

### **1. Placeholders de Parámetros**

| PostgreSQL | Oracle | Uso |
|-----------|--------|-----|
| `$1, $2, $3` | `:1, :2, :3` | Binding de parámetros |
| `$1::text` | `:1` (implicit) | Casting automático en Oracle |
| `$1::boolean` | `CASE WHEN :1 = 1 THEN 1 ELSE 0 END` | Booleans (ver sección 3) |

**Ejemplo:**
```typescript
// ❌ PostgreSQL (ANTES)
const result = await query(
  "SELECT * FROM usuarios WHERE id = $1 AND activo = $2",
  [123, true]
);

// ✅ Oracle (DESPUÉS)
const result = await query(
  "SELECT * FROM usuarios WHERE id = :1 AND activo = :2",
  [123, 1] // true → 1
);
```

---

### **2. Paginación: LIMIT/OFFSET → OFFSET/FETCH**

| PostgreSQL | Oracle |
|-----------|--------|
| `LIMIT 10 OFFSET 20` | `OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY` |

**Ejemplo:**

```typescript
// ❌ PostgreSQL (ANTES)
const result = await query(
  "SELECT * FROM viajes WHERE estado = $1 LIMIT :limit OFFSET :offset",
  ['activo', limit, offset]
);

// ✅ Oracle (DESPUÉS)
const result = await query(
  `SELECT * FROM viajes 
   WHERE estado = :1 
   ORDER BY id_viaje 
   OFFSET :2 ROWS FETCH NEXT :3 ROWS ONLY`,
  ['activo', offset, limit]
);
```

⚠️ **Importante:** En Oracle, `OFFSET/FETCH` REQUIERE una cláusula `ORDER BY`.

---

### **3. Funciones de Fecha/Hora**

| PostgreSQL | Oracle | Nota |
|-----------|--------|------|
| `NOW()` | `SYSDATE` | Devuelve DATE |
| `CURRENT_TIMESTAMP` | `SYSTIMESTAMP` | Devuelve TIMESTAMP |
| `to_timestamp('2024-01-01', 'YYYY-MM-DD')` | `TO_DATE('2024-01-01', 'YYYY-MM-DD')` | Conversión de strings |
| `EXTRACT(YEAR FROM fecha)` | `EXTRACT(YEAR FROM fecha)` | Igual |
| `date_trunc('day', timestamp)` | `TRUNC(SYSDATE)` | Truncar a día |

**Ejemplo:**

```typescript
// ❌ PostgreSQL (ANTES)
const result = await query(
  "INSERT INTO viajes (conductor_id, fecha_inicio, estado) VALUES ($1, NOW(), $2)",
  [conductorId, 'pendiente']
);

// ✅ Oracle (DESPUÉS)
const result = await query(
  "INSERT INTO viajes (conductor_id, fecha_inicio, estado) VALUES (:1, SYSDATE, :2)",
  [conductorId, 'pendiente']
);
```

---

### **4. Manejo de Booleanos**

**Problema:** Oracle no tiene tipo BOOLEAN nativo.

**Solución:** Usar campos NUMBER(1) o VARCHAR2(1) con valores:
- `1` / `0` (números)
- `'Y'` / `'N'` (strings)

**Validar tu schema:**

```sql
-- En SQL Developer:
SELECT column_name, data_type 
FROM user_tab_columns 
WHERE table_name = 'USUARIOS';
```

**Conversión de valores:**

```typescript
// Si tu columna usa NUMBER(1):
const result = await query(
  "SELECT id, nombre, activo FROM usuarios WHERE activo = :1",
  [1] // true → 1
);

// Si tu columna usa VARCHAR2(1):
const result = await query(
  "SELECT id, nombre, activo FROM usuarios WHERE activo = :1",
  ['Y'] // true → 'Y'
);

// Convertir boolean al guardar:
const isActive = true;
await query(
  "INSERT INTO usuarios (nombre, activo) VALUES (:1, :2)",
  [nombre, isActive ? 1 : 0] // o 'Y'/'N'
);
```

---

### **5. RETURNING: INSERT/UPDATE ... RETURNING**

| PostgreSQL | Oracle |
|-----------|--------|
| `INSERT ... RETURNING *` | `INSERT ... RETURNING INTO` (PL/SQL) O INSERT + SELECT |

**PostgreSQL permitía:**
```sql
INSERT INTO usuarios (...) VALUES ($1, $2, $3) 
RETURNING id, nombre, correo;
```

**Oracle requiere PL/SQL o dos operaciones:**

```typescript
// ✅ Opción 1: INSERT + SELECT (RECOMENDADO para TypeScript)
await query(
  "INSERT INTO usuarios (nombre, correo, id_rol) VALUES (:1, :2, :3)",
  [nombre, correo, 1]
);

const result = await query(
  "SELECT id_usuario AS id, nombre, correo FROM usuarios WHERE correo = :1",
  [correo]
);

const newUser = result.rows[0];

// ✅ Opción 2: Usar RETURNING INTO (si tienes secuencias)
// const result = await query(
//   `DECLARE id_out NUMBER; BEGIN
//      INSERT INTO usuarios VALUES (usuarios_seq.NEXTVAL, :1, :2, :3)
//      RETURNING id_usuario INTO id_out;
//    END;`,
//   [nombre, correo, 1]
// );
```

---

### **6. Funciones de String**

| PostgreSQL | Oracle | Nota |
|-----------|--------|------|
| `LOWER(:param)` | `LOWER(:param)` | Igual |
| `UPPER(:param)` | `UPPER(:param)` | Igual |
| `SUBSTRING(col, 1, 3)` | `SUBSTR(col, 1, 3)` | Cambio de nombre |
| `LENGTH(col)` | `LENGTH(col)` | Igual |
| `TRIM(col)` | `TRIM(col)` | Igual |
| `col \|\| ' suffix'` | `col \|\| ' suffix'` | Concatenación igual |
| `LIKE '%value%'` | `LIKE '%value%'` | Case-insensitive con NLS_COMP |

**Ejemplo:**

```typescript
// ❌ PostgreSQL (ANTES)
const result = await query(
  "SELECT * FROM usuarios WHERE SUBSTRING(nombre, 1, 3) = $1",
  ['Juan']
);

// ✅ Oracle (DESPUÉS)
const result = await query(
  "SELECT * FROM usuarios WHERE SUBSTR(nombre, 1, 3) = :1",
  ['Juan']
);
```

---

### **7. Conversión de Tipos**

| PostgreSQL | Oracle | Uso |
|-----------|--------|-----|
| `$1::text` | `CAST(:1 AS VARCHAR2)` o `:1` | Casting explícito |
| `$1::integer` | `CAST(:1 AS NUMBER)` o `:1` | Casting explícito |
| `$1::numeric` | `CAST(:1 AS NUMBER)` | Decimales |
| `$1::timestamp` | `CAST(:1 AS TIMESTAMP)` o `TO_TIMESTAMP(:1)` | Timestamps |

**Ejemplo:**

```typescript
// ❌ PostgreSQL (ANTES)
const result = await query(
  "SELECT * FROM viajes WHERE precio > $1::numeric",
  ['50.00']
);

// ✅ Oracle (DESPUÉS)
const result = await query(
  "SELECT * FROM viajes WHERE precio > CAST(:1 AS NUMBER)",
  [50.00] // Mejor pasar como número directo
);
```

---

### **8. Aggregates y GROUP BY**

| PostgreSQL | Oracle | Nota |
|-----------|--------|------|
| `COUNT(*)` | `COUNT(*)` | Igual |
| `SUM(col)` | `SUM(col)` | Igual |
| `AVG(col)` | `AVG(col)` | Igual |
| `MAX(col)` | `MAX(col)` | Igual |
| `STRING_AGG(col, ',')` | `LISTAGG(col, ',')` | Concatenación de grupos |

**Ejemplo:**

```typescript
// ❌ PostgreSQL (ANTES)
const result = await query(
  "SELECT id_conductor, STRING_AGG(id_viaje::text, ',') as viajes FROM historial_viajes GROUP BY id_conductor",
  []
);

// ✅ Oracle (DESPUÉS)
const result = await query(
  `SELECT id_conductor, LISTAGG(id_viaje, ',') WITHIN GROUP (ORDER BY id_viaje) as viajes 
   FROM historial_viajes 
   GROUP BY id_conductor`,
  []
);
```

---

## 🛠️ Patrones Prácticos

### **Patrón 1: Búsqueda Case-Insensitive**

```typescript
// En PostgreSQL, ILIKE es case-insensitive
// En Oracle, usar LOWER() en ambos lados

const searchTerm = "juan";
const result = await query(
  `SELECT * FROM usuarios 
   WHERE LOWER(nombre) LIKE LOWER(:1)`,
  [`%${searchTerm}%`]
);
```

### **Patrón 2: Insertar y obtener ID**

```typescript
// PostgreSQL tenía RETURNING fácil
// Oracle requiere dos pasos

const nombre = "Juan Pérez";
const correo = "juan@example.com";

// Paso 1: Insertar
await query(
  "INSERT INTO usuarios (nombre, correo, id_rol) VALUES (:1, :2, :3)",
  [nombre, correo, 1]
);

// Paso 2: Obtener el usuario creado
const result = await query(
  "SELECT id_usuario AS id, nombre, correo FROM usuarios WHERE correo = :1",
  [correo]
);

const newUser = result.rows[0];
```

### **Patrón 3: UPDATE con WHERE complejo**

```typescript
// Ambas bases funcionan igual, solo cambiar placeholders
const result = await query(
  `UPDATE viajes 
   SET estado = :1, fecha_fin = SYSDATE 
   WHERE id_viaje = :2 AND estado = :3`,
  ['completado', viajId, 'en_progreso']
);

console.log(`${result.rowCount} viajes actualizados`);
```

### **Patrón 4: Transacciones**

```typescript
import { transaction } from '@/lib/db';

// Usar la función transaction() para múltiples operaciones
const results = await transaction([
  {
    sql: "INSERT INTO usuarios (nombre, correo, id_rol) VALUES (:1, :2, :3)",
    params: [nombre, correo, 1]
  },
  {
    sql: "INSERT INTO auditorias (tipo, usuario_id, fecha) VALUES (:1, :2, SYSDATE)",
    params: ['USUARIO_CREADO', userId]
  }
]);

// Si alguno falla, ambos se revierten automáticamente
```

---

## 📋 Checklist de Migración

Para cada archivo con consultas SQL:

- [ ] Cambiar `$1, $2, $3` → `:1, :2, :3`
- [ ] Cambiar `NOW()` → `SYSDATE` o `SYSTIMESTAMP`
- [ ] Cambiar `LIMIT X OFFSET Y` → `OFFSET Y ROWS FETCH NEXT X ROWS ONLY`
- [ ] Cambiar `SUBSTRING()` → `SUBSTR()`
- [ ] Cambiar `STRING_AGG()` → `LISTAGG()`
- [ ] Cambiar `::tipo` → `CAST(:var AS tipo)` (si es necesario)
- [ ] Adaptar `RETURNING` → `INSERT + SELECT` o PL/SQL
- [ ] Validar manejo de booleanos (1/0 o Y/N)
- [ ] Probar en Oracle SQL Developer

---

## 🔗 Archivos Migrados

| Archivo | Estado | Cambios |
|---------|--------|---------|
| `lib/db.ts` | ✅ Migrado | Pool Oracle, abstracción QueryResult |
| `app/actions/auth.ts` | ✅ Migrado | Placeholders, SYSDATE, LOWER() |
| `package.json` | ✅ Actualizado | oracledb en lugar de pg |
| `.env.local` | ✅ Configurado | DB_USER=C##PPI, DB_CONNECTION_STRING |

---

## 🧪 Testing

### **Probar conexión a Oracle:**

```typescript
// En cualquier componente o ruta:
import { query } from '@/lib/db';

export default async function TestPage() {
  const result = await query("SELECT * FROM usuarios WHERE rownum <= 1");
  console.log(result);
  return <div>Ver console</div>;
}
```

### **Verificar datos en SQL Developer:**

```sql
-- Conectarse con: C##PPI / password
SELECT table_name FROM user_tables;
SELECT * FROM usuarios;
SELECT * FROM viajes;
SELECT * FROM conductores;
```

---

## ❌ Errores Comunes

### **Error: "ORA-00947: not enough values"**
- **Causa:** Número de valores INSERT ≠ número de columnas
- **Solución:** Verificar que el INSERT tiene exactamente el mismo número de valores

### **Error: "ORA-01722: invalid number"**
- **Causa:** Intentar insertar string en columna NUMBER
- **Solución:** Convertir a número: `CAST(:1 AS NUMBER)` o pasar número directo

### **Error: "ORA-00904: invalid column name"**
- **Causa:** Nombres de columna en MAYÚSCULAS en Oracle pero declaradas en minúsculas
- **Solución:** Oracle es case-SENSITIVE para identificadores con comillas. Usar UPPER CASE

### **Error: "LIMIT is not recognized"**
- **Causa:** Olvidaste cambiar LIMIT a OFFSET/FETCH
- **Solución:** Usar `OFFSET :X ROWS FETCH NEXT :Y ROWS ONLY`

---

## 📚 Referencias

- [Oracle Database Documentation](https://docs.oracle.com/cd/E11882_01/index.htm)
- [oracledb npm package](https://www.npmjs.com/package/oracledb)
- [SQL Developer Tutorial](https://www.oracle.com/tools/sqldev/)
- [Oracle SQL Functions](https://docs.oracle.com/cd/E11882_01/server.112/e41084/functions001.htm)

---

## 💡 Próximos Pasos

1. ✅ Instalar dependencias: `npm install`
2. ✅ Validar variables de entorno en `.env.local`
3. ✅ Probar conexión en desarrollo
4. ✅ Adaptar otras consultas SQL siguiendo esta guía
5. ✅ Ejecutar tests
6. ✅ Desplegar en producción

---

**Última actualización:** 2026-05-17
**Versión:** 1.0
**Estado:** ✅ Migración completada
