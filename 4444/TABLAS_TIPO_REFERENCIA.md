# 📊 Tablas Tipo (Catálogo) - Referencia Completa

## 🎯 ¿Qué son las Tablas Tipo?

Son tablas que contienen **datos estáticos/configurables** que se usan en **dropdowns, select, filtros, validaciones** en la aplicación. No cambian frecuentemente.

---

## 📋 TABLAS TIPO DISPONIBLES

### 1️⃣ **TIPOS_ROLES** 
*Roles/perfiles de usuarios del sistema*

**Estructura:**
```sql
CREATE TABLE TIPOS_ROLES (
  id_rol      NUMBER PRIMARY KEY,
  nombre      VARCHAR2(50),
  descripcion VARCHAR2(255),
  activo      NUMBER(1)
);
```

**Datos insertados:**
| id_rol | nombre | descripcion | activo |
|--------|--------|-------------|--------|
| 1 | PASAJERO | Usuario que solicita viajes | 1 |
| 2 | CONDUCTOR | Usuario que ofrece viajes | 1 |
| 3 | ADMIN | Administrador del sistema | 1 |

**Uso en aplicación:**
```typescript
// En formulario de registro
const roles = await query("SELECT id_rol, nombre FROM TIPOS_ROLES WHERE activo = :1 ORDER BY nombre", [1]);

// Resultado esperado:
// [
//   { id_rol: 1, nombre: 'PASAJERO' },
//   { id_rol: 2, nombre: 'CONDUCTOR' },
//   { id_rol: 3, nombre: 'ADMIN' }
// ]

// En dropdown HTML:
// <select>
//   <option value="1">PASAJERO</option>
//   <option value="2">CONDUCTOR</option>
//   <option value="3">ADMIN</option>
// </select>
```

---

### 2️⃣ **CIUDADES**
*Ciudades/ubicaciones disponibles en la app*

**Estructura:**
```sql
CREATE TABLE CIUDADES (
  id_ciudad    NUMBER PRIMARY KEY,
  nombre       VARCHAR2(100),
  departamento VARCHAR2(100),
  pais         VARCHAR2(100),
  activo       NUMBER(1)
);
```

**Datos insertados:**
| id_ciudad | nombre | departamento | pais | activo |
|-----------|--------|--------------|------|--------|
| 1 | Medellín | Antioquia | Colombia | 1 |
| 2 | Bogotá | Cundinamarca | Colombia | 1 |
| 3 | Cali | Valle del Cauca | Colombia | 1 |

**Uso en aplicación:**
```typescript
// En formulario de viaje (origen y destino)
const ciudades = await query(
  "SELECT id_ciudad, nombre, departamento FROM CIUDADES WHERE activo = :1 ORDER BY nombre",
  [1]
);

// Resultado esperado:
// [
//   { id_ciudad: 1, nombre: 'Bogotá', departamento: 'Cundinamarca' },
//   { id_ciudad: 2, nombre: 'Cali', departamento: 'Valle del Cauca' },
//   { id_ciudad: 3, nombre: 'Medellín', departamento: 'Antioquia' }
// ]

// En dropdown HTML:
// <select>
//   <option value="1">Bogotá (Cundinamarca)</option>
//   <option value="2">Cali (Valle del Cauca)</option>
//   <option value="3">Medellín (Antioquia)</option>
// </select>
```

---

### 3️⃣ **ESTADOS_VIAJE**
*Estados posibles de un viaje en el sistema*

**Estructura:**
```sql
CREATE TABLE ESTADOS_VIAJE (
  id_estado   NUMBER PRIMARY KEY,
  nombre      VARCHAR2(50),
  descripcion VARCHAR2(255)
);
```

**Datos insertados:**
| id_estado | nombre | descripcion |
|-----------|--------|-------------|
| 1 | PENDIENTE | En espera de aceptación |
| 2 | ACTIVO | En progreso |
| 3 | COMPLETADO | Finalizado correctamente |
| 4 | CANCELADO | Cancelado por usuario o sistema |

**Uso en aplicación:**
```typescript
// Obtener estado actual de un viaje
const estadoViaje = await query(
  `SELECT v.id_viaje, v.origen, v.destino, e.nombre AS estado, e.descripcion
   FROM VIAJES v
   JOIN ESTADOS_VIAJE e ON v.id_estado_viaje = e.id_estado
   WHERE v.id_viaje = :1`,
  [viajeId]
);

// Para mostrar en UI:
// Estado: ACTIVO (En progreso)

// Cambiar estado de viaje:
await query(
  "UPDATE VIAJES SET id_estado_viaje = :1 WHERE id_viaje = :2",
  [3, viajeId] // 3 = COMPLETADO
);
```

---

### 4️⃣ **ESTADOS_RESERVA**
*Estados posibles de una reserva*

**Estructura:**
```sql
CREATE TABLE ESTADOS_RESERVA (
  id_estado   NUMBER PRIMARY KEY,
  nombre      VARCHAR2(50),
  descripcion VARCHAR2(255)
);
```

**Datos insertados:**
| id_estado | nombre | descripcion |
|-----------|--------|-------------|
| 1 | RESERVADA | Reserva confirmada |
| 2 | EN_VIAJE | Durante el viaje |
| 3 | COMPLETADA | Finalizada |
| 4 | CANCELADA | Cancelada |

**Uso en aplicación:**
```typescript
// Listar reservas activas de un pasajero
const reservas = await query(
  `SELECT r.id_reserva, r.cantidad_pasajeros, e.nombre AS estado, v.origen, v.destino
   FROM RESERVAS r
   JOIN ESTADOS_RESERVA e ON r.id_estado_reserva = e.id_estado
   JOIN VIAJES v ON r.id_viaje = v.id_viaje
   WHERE r.id_pasajero = :1 AND e.nombre IN ('RESERVADA', 'EN_VIAJE')
   ORDER BY r.fecha_reserva DESC`,
  [pasajeroId]
);

// Mostrar badge con color según estado:
// RESERVADA → Azul
// EN_VIAJE → Amarillo
// COMPLETADA → Verde
// CANCELADA → Rojo
```

---

### 5️⃣ **ESTADOS_PAGO**
*Estados posibles de un pago*

**Estructura:**
```sql
CREATE TABLE ESTADOS_PAGO (
  id_estado   NUMBER PRIMARY KEY,
  nombre      VARCHAR2(50),
  descripcion VARCHAR2(255)
);
```

**Datos insertados:**
| id_estado | nombre | descripcion |
|-----------|--------|-------------|
| 1 | PENDIENTE | En espera de pago |
| 2 | COMPLETADO | Pagado |
| 3 | REEMBOLSADO | Reembolsado |

**Uso en aplicación:**
```typescript
// Obtener pagos pendientes
const pagosPendientes = await query(
  `SELECT p.id_pago, p.monto, e.nombre AS estado, v.origen, v.destino
   FROM PAGOS p
   JOIN ESTADOS_PAGO e ON p.id_estado_pago = e.id_estado
   JOIN VIAJES v ON p.id_viaje = v.id_viaje
   WHERE p.id_usuario = :1 AND e.nombre = 'PENDIENTE'`,
  [usuarioId]
);

// Marcar pago como completado
await query(
  "UPDATE PAGOS SET id_estado_pago = :1 WHERE id_pago = :2",
  [2, pagoId] // 2 = COMPLETADO
);
```

---

### 6️⃣ **MARCAS_VEHICULOS**
*Marcas/fabricantes de vehículos*

**Estructura:**
```sql
CREATE TABLE MARCAS_VEHICULOS (
  id_marca    NUMBER PRIMARY KEY,
  nombre      VARCHAR2(50),
  pais_origen VARCHAR2(50)
);
```

**Datos insertados:**
| id_marca | nombre | pais_origen |
|----------|--------|-------------|
| 1 | Toyota | Japón |
| 2 | Chevrolet | USA |
| 3 | Renault | Francia |
| 4 | Hyundai | Corea |

**Uso en aplicación:**
```typescript
// En formulario de registro de vehículo
const marcas = await query(
  "SELECT id_marca, nombre, pais_origen FROM MARCAS_VEHICULOS ORDER BY nombre",
  []
);

// Resultado esperado:
// [
//   { id_marca: 2, nombre: 'Chevrolet', pais_origen: 'USA' },
//   { id_marca: 4, nombre: 'Hyundai', pais_origen: 'Corea' },
//   { id_marca: 3, nombre: 'Renault', pais_origen: 'Francia' },
//   { id_marca: 1, nombre: 'Toyota', pais_origen: 'Japón' }
// ]

// En dropdown:
// <select>
//   <option value="2">Chevrolet (USA)</option>
//   <option value="4">Hyundai (Corea)</option>
//   <option value="3">Renault (Francia)</option>
//   <option value="1">Toyota (Japón)</option>
// </select>
```

---

### 7️⃣ **METODOS_PAGO**
*Métodos de pago disponibles en la app*

**Estructura:**
```sql
CREATE TABLE METODOS_PAGO (
  id_metodo   NUMBER PRIMARY KEY,
  nombre      VARCHAR2(50),
  descripcion VARCHAR2(255),
  activo      NUMBER(1)
);
```

**Datos insertados:**
| id_metodo | nombre | descripcion | activo |
|-----------|--------|-------------|--------|
| 1 | TARJETA_CREDITO | Pago con tarjeta de crédito | 1 |
| 2 | TARJETA_DEBITO | Pago con tarjeta de débito | 1 |
| 3 | BILLETERA_DIGITAL | Pago con billetera digital | 1 |
| 4 | EFECTIVO | Pago en efectivo al conductor | 1 |

**Uso en aplicación:**
```typescript
// En checkout/pago
const metodosPago = await query(
  "SELECT id_metodo, nombre, descripcion FROM METODOS_PAGO WHERE activo = :1 ORDER BY nombre",
  [1]
);

// Resultado esperado:
// [
//   { id_metodo: 4, nombre: 'EFECTIVO', descripcion: 'Pago en efectivo al conductor' },
//   { id_metodo: 3, nombre: 'BILLETERA_DIGITAL', descripcion: 'Pago con billetera digital' },
//   { id_metodo: 2, nombre: 'TARJETA_DEBITO', descripcion: 'Pago con tarjeta de débito' },
//   { id_metodo: 1, nombre: 'TARJETA_CREDITO', descripcion: 'Pago con tarjeta de crédito' }
// ]

// En radio buttons o dropdown:
// <input type="radio" name="metodo" value="4"> Efectivo
// <input type="radio" name="metodo" value="3"> Billetera Digital
// <input type="radio" name="metodo" value="2"> Tarjeta Débito
// <input type="radio" name="metodo" value="1"> Tarjeta Crédito
```

---

## 🔗 RELACIONES CON OTRAS TABLAS

```
TIPOS_ROLES ──────────→ USUARIOS (id_rol)
                              ↓
CIUDADES ────────────→ VIAJES (id_ciudad_origen, id_ciudad_destino)
ESTADOS_VIAJE ───────→ VIAJES (id_estado_viaje)
ESTADOS_RESERVA ─────→ RESERVAS (id_estado_reserva)
ESTADOS_PAGO ────────→ PAGOS (id_estado_pago)
MARCAS_VEHICULOS ────→ VEHICULOS (id_marca)
METODOS_PAGO ────────→ PAGOS (id_metodo_pago)
```

---

## 💻 CONSULTA HELPER: Obtener Todas las Tablas Tipo

```typescript
// lib/tables.ts - Funciones para obtener datos tipo

import { query } from "@/lib/db";

export async function getTiposRoles() {
  const result = await query(
    "SELECT id_rol, nombre FROM TIPOS_ROLES WHERE activo = :1 ORDER BY nombre",
    [1]
  );
  return result.rows;
}

export async function getCiudades() {
  const result = await query(
    "SELECT id_ciudad, nombre, departamento FROM CIUDADES WHERE activo = :1 ORDER BY nombre",
    [1]
  );
  return result.rows;
}

export async function getEstadosViaje() {
  const result = await query(
    "SELECT id_estado, nombre, descripcion FROM ESTADOS_VIAJE ORDER BY nombre",
    []
  );
  return result.rows;
}

export async function getEstadosReserva() {
  const result = await query(
    "SELECT id_estado, nombre FROM ESTADOS_RESERVA ORDER BY nombre",
    []
  );
  return result.rows;
}

export async function getEstadosPago() {
  const result = await query(
    "SELECT id_estado, nombre FROM ESTADOS_PAGO ORDER BY nombre",
    []
  );
  return result.rows;
}

export async function getMarcasVehiculos() {
  const result = await query(
    "SELECT id_marca, nombre, pais_origen FROM MARCAS_VEHICULOS ORDER BY nombre",
    []
  );
  return result.rows;
}

export async function getMetodosPago() {
  const result = await query(
    "SELECT id_metodo, nombre, descripcion FROM METODOS_PAGO WHERE activo = :1 ORDER BY nombre",
    [1]
  );
  return result.rows;
}

// Uso en componentes:
// const roles = await getTiposRoles();
// const ciudades = await getCiudades();
// const metodos = await getMetodosPago();
```

---

## 🎨 MAPEO VISUAL: Dónde Se Usan Estas Tablas

```
┌─────────────────────────────────────────────────────────────┐
│                    APLICACIÓN CAR4YOU                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  📋 REGISTRO DE USUARIOS                                     │
│  ├─ Seleccionar Rol ──────────────→ TIPOS_ROLES            │
│  └─ Completar perfil              [1=Pasajero, 2=Conductor] │
│                                                               │
│  🚗 CREAR VIAJE (Conductor)                                  │
│  ├─ Seleccionar origen ───────────→ CIUDADES               │
│  ├─ Seleccionar destino ─────────→ CIUDADES                │
│  ├─ Seleccionar vehículo ────────→ MARCAS_VEHICULOS        │
│  └─ Estado inicial ──────────────→ ESTADOS_VIAJE (PENDIENTE)│
│                                                               │
│  🏪 BUSCAR VIAJES (Pasajero)                                │
│  ├─ Filtrar por origen ─────────→ CIUDADES                 │
│  ├─ Filtrar por destino ────────→ CIUDADES                 │
│  └─ Ver estado del viaje ───────→ ESTADOS_VIAJE            │
│                                                               │
│  💳 REALIZAR PAGO                                            │
│  ├─ Seleccionar método ─────────→ METODOS_PAGO             │
│  └─ Seguimiento estado ────────→ ESTADOS_PAGO              │
│                                                               │
│  📦 VER MIS RESERVAS                                         │
│  └─ Estado de cada reserva ────→ ESTADOS_RESERVA           │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 📝 CHECKLIST: Tablas Tipo Disponibles

- [x] TIPOS_ROLES (3 registros)
- [x] CIUDADES (3 registros)
- [x] ESTADOS_VIAJE (4 registros)
- [x] ESTADOS_RESERVA (4 registros)
- [x] ESTADOS_PAGO (3 registros)
- [x] MARCAS_VEHICULOS (4 registros)
- [x] METODOS_PAGO (4 registros)

**Total: 7 tablas tipo con 25 registros estáticos listos para usar**

---

## 🚀 PRÓXIMAS ACCIONES

1. ✅ Ejecutar SQL_SETUP_ORACLE.sql en SQL Developer
2. ✅ Verificar que se crearon las tablas tipo
3. ✅ Crear el archivo `lib/tables.ts` con funciones helper
4. ✅ Importar en tus componentes cuando necesites los datos
5. ✅ Poblar dropdowns, selects, filtros

¿Necesitas que cree el archivo `lib/tables.ts` ya hecho? 😊
