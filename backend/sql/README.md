# Scripts de Base de Datos - Car4You

## 📋 Descripción General

Este directorio contiene 4 scripts SQL para organizar, limpiar y documentar la base de datos de Car4You en Oracle SQL Developer.

## 📁 Archivos Incluidos

### 1. **01_LIMPIAR_TABLAS.sql** - Limpieza de Datos
**Propósito:** Vacía todos los datos de las tablas manteniendo la estructura
- Deshabilita restricciones de integridad referencial (FK)
- Ejecuta TRUNCATE en todas las tablas (en orden inverso de dependencias)
- Rehabilita todas las restricciones
- Mantiene intacta la estructura de las tablas

**Cuándo usar:** Antes de ejecutar el script de creación de tablas para limpiar datos previos

---

### 2. **02_CREAR_TABLAS.sql** - Creación de Tablas
**Propósito:** Define toda la estructura de la base de datos
- Crea 7 tablas de catálogo (TIPOS_ROLES, CIUDADES, MARCAS, etc)
- Crea 8 tablas principales (USUARIOS, VIAJES, RESERVAS, PAGOS, etc)
- Crea 2 tablas de auditoría (AUDITORIA_USUARIOS, AUDITORIA_SOLICITUDES_ROL)
- **Total: 17 tablas** con todas sus columnas, tipos de datos, constraints y relaciones

**Incluye:**
- Claves primarias (PRIMARY KEY)
- Claves foráneas (FOREIGN KEY) con relaciones correctas
- Constraints de validación (CHECK)
- Valores por defecto (DEFAULT)
- Índices automáticos en columnas ID

---

### 3. **03_CREAR_INDICES.sql** - Creación de Índices
**Propósito:** Optimiza el performance de las consultas
- Crea índices en columnas frecuentemente consultadas (ID, correo, placa, etc)
- Incluye índices compuestos para búsquedas complejas
- Optimiza búsquedas por:
  - Usuario (correo, documento)
  - Viajes (origen, destino, fecha)
  - Reservas (pasajero, viaje, estado)
  - Pagos (usuario, estado, fecha)
  - Auditoría (usuario, fecha)

**Total:** ~45+ índices para máximo performance

---

### 4. **04_ESQUEMA_BDATOS.sql** - Documentación del Esquema
**Propósito:** Documenta la estructura completa de la base de datos
- Lista todas las tablas con descripción
- Muestra todas las columnas, tipos de datos y constraints
- Incluye diagrama de relaciones ER
- Proporciona consultas para estadísticas

---

## 🚀 Orden de Ejecución

### **Opción A: Limpieza de Base Datos Existente**
Si ya tienes tablas creadas y solo necesitas limpiar los datos:

```
1. Ejecuta: 01_LIMPIAR_TABLAS.sql
✓ Los datos se borran pero las tablas permanecen
```

### **Opción B: Creación Completa desde Cero**
Si no tienes nada o quieres recrear todo:

```
1. Ejecuta: 02_CREAR_TABLAS.sql
   ✓ Crea todas las 17 tablas

2. Ejecuta: 03_CREAR_INDICES.sql
   ✓ Crea los índices para optimización

3. (Opcional) Ejecuta: 04_ESQUEMA_BDATOS.sql
   ✓ Genera documentación del esquema
```

### **Opción C: Reemplazo Total (Recomendado)**
Si necesitas limpiar completamente y empezar de nuevo:

```
1. Ejecuta: 01_LIMPIAR_TABLAS.sql
   ✓ Limpia todos los datos

2. (Opcional) DROP todas las tablas manualmente o
   Ejecuta: 02_CREAR_TABLAS.sql (recreará sobre las existentes)

3. Ejecuta: 03_CREAR_INDICES.sql
   ✓ Crea índices de performance
```

---

## 📊 Estructura de Tablas

### Tablas de Catálogo (7)
- **TIPOS_ROLES** - Pasajero, Conductor, Administrador
- **ESTADOS_VIAJE** - Programado, En Curso, Completado, Cancelado
- **ESTADOS_RESERVA** - Pendiente, Confirmada, Rechazada, Cancelada
- **ESTADOS_PAGO** - Pendiente, Completado, Fallido, Reembolsado
- **METODOS_PAGO** - Tarjeta Crédito, Débito, Billetera Digital, etc
- **MARCAS_VEHICULOS** - Toyota, Honda, Chevrolet, etc
- **CIUDADES** - Medellín, Bogotá, Cali, etc

### Tablas Principales (8)
- **USUARIOS** - Todos los usuarios del sistema (Pasajeros, Conductores, Admins)
- **DOCUMENTOS_USUARIO** - DNI, Licencia, Certificados, etc
- **VEHICULOS** - Vehículos registrados por conductores
- **VIAJES** - Viajes publicados (operación principal)
- **RESERVAS** - Reservas de pasajeros en viajes
- **PAGOS** - Pagos de reservas
- **CALIFICACIONES** - Calificaciones entre usuarios
- **SOLICITUDES_CAMBIO_ROL** - Solicitudes para cambiar de rol

### Tablas de Auditoría (2)
- **AUDITORIA_USUARIOS** - Registro de cambios en usuarios
- **AUDITORIA_SOLICITUDES_ROL** - Registro de cambios en solicitudes

---

## 🔄 Relaciones Principales

```
USUARIOS (1) ←─────────┬──────────→ (muchos) VIAJES
           (1) ←───────┼──────────→ (muchos) RESERVAS
           (1) ←───────┼──────────→ (muchos) PAGOS
           (1) ←───────┼──────────→ (muchos) DOCUMENTOS_USUARIO
           (1) ←───────┼──────────→ (muchos) VEHICULOS
           (1) ←───────┴──────────→ (muchos) SOLICITUDES_CAMBIO_ROL

VIAJES (1) ←────────────→ (muchos) RESERVAS
      (1) ←────────────→ (muchos) CALIFICACIONES

VEHICULOS (muchos) ←──────────→ (1) MARCAS_VEHICULOS

CIUDADES (1) ←──────────────→ (muchos) VIAJES (como origen/destino)
```

---

## 💡 Tips de Ejecución en SQL Developer

### Para ejecutar un script:
1. **Abre el archivo** en SQL Developer (File > Open)
2. **Asegúrate de estar conectado** a tu base de datos
3. **Ejecuta todo** (Ctrl+Enter o F5)
4. **Verifica el resultado** en la pestaña "Script Output"

### Para ejecutar líneas específicas:
1. **Selecciona el código** que necesitas
2. **Presiona Ctrl+Enter** para ejecutar solo la selección

### Ver el resultado:
- Los scripts terminan con `SELECT 'Mensaje exitosamente' FROM DUAL;`
- Si ves el mensaje, la ejecución fue correcta

---

## ✅ Checklist de Implementación

- [ ] Tengo acceso a SQL Developer
- [ ] Estoy conectado a la base de datos
- [ ] He ejecutado 01_LIMPIAR_TABLAS.sql
- [ ] He ejecutado 02_CREAR_TABLAS.sql
- [ ] He ejecutado 03_CREAR_INDICES.sql
- [ ] He verificado que todas las tablas existen
- [ ] He revisado 04_ESQUEMA_BDATOS.sql para documentación

---

## 🔍 Cómo Verificar que Todo Está Correcto

### Ver todas las tablas creadas:
```sql
SELECT table_name FROM user_tables ORDER BY table_name;
```

### Ver columnas de una tabla específica:
```sql
SELECT column_name, data_type FROM user_tab_columns 
WHERE table_name = 'USUARIOS' 
ORDER BY column_id;
```

### Ver índices creados:
```sql
SELECT index_name, table_name, column_name 
FROM user_ind_columns 
ORDER BY table_name, index_name;
```

### Ver relaciones (Foreign Keys):
```sql
SELECT 
  constraint_name, 
  table_name, 
  r_table_name 
FROM user_constraints 
WHERE constraint_type = 'R' 
ORDER BY table_name;
```

---

## 📝 Notas Importantes

1. **Los scripts están optimizados** para Oracle Database
2. **El orden es importante** - no cambies la secuencia
3. **Los scripts son idempotentes** - pueden ejecutarse múltiples veces
4. **Usa TRUNCATE, no DELETE** - es más rápido para tablas grandes
5. **Los índices mejoran el performance** - no los omitas
6. **La auditoría es importante** - mantén esas tablas

---

## ❓ Preguntas Frecuentes

**P: ¿Puedo ejecutar solo el script de creación de tablas sin limpiar primero?**
A: Sí, si las tablas no existen. Si existen, obtendrás error. Ejecuta primero el de limpieza.

**P: ¿Cuánto tiempo tarda cada script?**
A: Normalmente segundos:
- Limpieza: 1-2 segundos
- Creación de tablas: 2-3 segundos
- Creación de índices: 2-3 segundos
- Esquema: 1 segundo

**P: ¿Qué pasa si cometo un error durante la ejecución?**
A: Usa ROLLBACK para deshacer cambios:
```sql
ROLLBACK;
```

**P: ¿Puedo agregar más tablas después?**
A: Claro, los scripts son modulares. Agrega tus nuevas tablas sin problemas.

---

## 📞 Soporte

Si tienes preguntas sobre los scripts o necesitas modificarlos, revisa la documentación de Oracle SQL o contacta al equipo de desarrollo.

¡Éxito con tu base de datos Car4You! 🚗
