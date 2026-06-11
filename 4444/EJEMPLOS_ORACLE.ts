/**
 * EJEMPLOS PRÁCTICOS: Conversión de Consultas PostgreSQL → Oracle
 * Usa estos patrones como referencia para adaptar nuevas consultas
 */

import { query, transaction } from "@/lib/db";

// ============================================================================
// 1️⃣ EJEMPLOS BÁSICOS: SELECT, INSERT, UPDATE, DELETE
// ============================================================================

/**
 * EJEMPLO 1: SELECT simple
 * PostgreSQL: SELECT * FROM usuarios WHERE id = $1
 * Oracle: SELECT * FROM usuarios WHERE id = :1
 */
export async function obtenerUsuarioPorId(userId: number) {
  const result = await query(
    "SELECT id_usuario AS id, nombre, correo FROM usuarios WHERE id_usuario = :1",
    [userId]
  );
  return result.rows[0] || null;
}

/**
 * EJEMPLO 2: SELECT con múltiples condiciones
 * PostgreSQL: WHERE col1 = $1 AND col2 = $2
 * Oracle: WHERE col1 = :1 AND col2 = :2
 */
export async function obtenerViajesPorConductor(conductorId: number, estado: string) {
  const result = await query(
    `SELECT id_viaje, destino, origen, estado, precio
     FROM viajes
     WHERE id_conductor = :1 AND estado = :2
     ORDER BY fecha_inicio DESC`,
    [conductorId, estado]
  );
  return result.rows;
}

/**
 * EJEMPLO 3: INSERT simple
 * PostgreSQL: INSERT INTO ... VALUES ($1, $2, $3)
 * Oracle: INSERT INTO ... VALUES (:1, :2, :3)
 * ⚠️ CRÍTICO: Usar SYSDATE en lugar de NOW()
 */
export async function crearViaje(
  conductorId: number,
  origen: string,
  destino: string,
  precio: number
) {
  const result = await query(
    `INSERT INTO viajes (id_conductor, origen, destino, precio, estado, fecha_inicio)
     VALUES (:1, :2, :3, :4, :5, SYSDATE)`,
    [conductorId, origen, destino, precio, "pendiente"]
  );
  return result.rowCount > 0;
}

/**
 * EJEMPLO 4: INSERT con RETURNING (2 pasos en Oracle)
 * PostgreSQL: INSERT ... RETURNING id, nombre
 * Oracle: INSERT + SELECT posterior
 */
export async function crearViajeYObtener(
  conductorId: number,
  origen: string,
  destino: string,
  precio: number
) {
  // Paso 1: Insertar
  await query(
    `INSERT INTO viajes (id_conductor, origen, destino, precio, estado, fecha_inicio)
     VALUES (:1, :2, :3, :4, :5, SYSDATE)`,
    [conductorId, origen, destino, precio, "pendiente"]
  );

  // Paso 2: Obtener el viaje creado (usando MAX para el más reciente)
  const result = await query(
    `SELECT id_viaje, id_conductor, origen, destino, precio, estado
     FROM viajes
     WHERE id_conductor = :1 AND origen = :2 AND destino = :3
     AND estado = :4
     ORDER BY fecha_inicio DESC
     FETCH FIRST 1 ROW ONLY`,
    [conductorId, origen, destino, "pendiente"]
  );

  return result.rows[0] || null;
}

/**
 * EJEMPLO 5: UPDATE
 * PostgreSQL: UPDATE tabla SET col = $1 WHERE id = $2
 * Oracle: UPDATE tabla SET col = :1 WHERE id = :2
 */
export async function actualizarEstadoViaje(viajeId: number, nuevoEstado: string) {
  const result = await query(
    `UPDATE viajes
     SET estado = :1, fecha_actualizacion = SYSDATE
     WHERE id_viaje = :2`,
    [nuevoEstado, viajeId]
  );
  return result.rowCount;
}

/**
 * EJEMPLO 6: DELETE
 * PostgreSQL: DELETE FROM tabla WHERE id = $1
 * Oracle: DELETE FROM tabla WHERE id = :1
 */
export async function eliminarViaje(viajeId: number) {
  const result = await query(
    "DELETE FROM viajes WHERE id_viaje = :1",
    [viajeId]
  );
  return result.rowCount;
}

// ============================================================================
// 2️⃣ PAGINACIÓN: LIMIT/OFFSET → OFFSET/FETCH
// ============================================================================

/**
 * EJEMPLO 7: Paginación
 * PostgreSQL: LIMIT 10 OFFSET 20
 * Oracle: OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY
 * ⚠️ Oracle REQUIERE ORDER BY con OFFSET/FETCH
 */
export async function obtenerViajesPaginados(
  page: number,
  pageSize: number = 10
) {
  const offset = (page - 1) * pageSize;

  const result = await query(
    `SELECT id_viaje, origen, destino, precio, estado
     FROM viajes
     ORDER BY fecha_inicio DESC
     OFFSET :1 ROWS FETCH NEXT :2 ROWS ONLY`,
    [offset, pageSize]
  );

  return result.rows;
}

/**
 * EJEMPLO 8: Obtener total de registros (para paginación)
 */
export async function contarViajes() {
  const result = await query(
    "SELECT COUNT(*) AS total FROM viajes"
  );
  return result.rows[0]?.total || 0;
}

// ============================================================================
// 3️⃣ BOOLEANOS: Manejo correcto según tipo de dato
// ============================================================================

/**
 * EJEMPLO 9: Booleanos como NUMBER(1) - valores 1/0
 * ⚠️ Validar tu schema en SQL Developer:
 *    SELECT column_name, data_type FROM user_tab_columns WHERE table_name='USUARIOS';
 */
export async function obtenerUsuariosActivos() {
  const result = await query(
    "SELECT id_usuario, nombre, correo FROM usuarios WHERE activo = :1",
    [1] // true → 1
  );
  return result.rows;
}

export async function desactivarUsuario(userId: number) {
  const result = await query(
    "UPDATE usuarios SET activo = :1, fecha_desactivacion = SYSDATE WHERE id_usuario = :2",
    [0, userId] // false → 0
  );
  return result.rowCount;
}

/**
 * EJEMPLO 10: Booleanos como VARCHAR2(1) - valores Y/N
 * (Alternativa si tu schema usa Y/N en lugar de 1/0)
 */
export async function obtenerConductoresVerificados() {
  const result = await query(
    "SELECT id_conductor, nombre FROM conductores WHERE verificado = :1",
    ['Y'] // true → 'Y'
  );
  return result.rows;
}

// ============================================================================
// 4️⃣ FUNCIONES DE FECHA
// ============================================================================

/**
 * EJEMPLO 11: Fechas
 * PostgreSQL: NOW(), CURRENT_TIMESTAMP
 * Oracle: SYSDATE (DATE), SYSTIMESTAMP (TIMESTAMP)
 */
export async function obtenerViajesHoy() {
  const result = await query(
    `SELECT id_viaje, origen, destino
     FROM viajes
     WHERE TRUNC(fecha_inicio) = TRUNC(SYSDATE)`,
    []
  );
  return result.rows;
}

/**
 * EJEMPLO 12: Comparación de fechas
 */
export async function obtenerViajesPendientesUltimaSemana() {
  const result = await query(
    `SELECT id_viaje, origen, destino, fecha_inicio
     FROM viajes
     WHERE estado = :1
     AND fecha_inicio >= SYSDATE - 7
     AND fecha_inicio <= SYSDATE
     ORDER BY fecha_inicio DESC`,
    ['pendiente']
  );
  return result.rows;
}

/**
 * EJEMPLO 13: Conversión de string a DATE
 * PostgreSQL: to_timestamp('2024-01-01', 'YYYY-MM-DD')
 * Oracle: TO_DATE('2024-01-01', 'YYYY-MM-DD')
 */
export async function obtenerViajesEnFecha(fechaStr: string) {
  const result = await query(
    `SELECT id_viaje, origen, destino
     FROM viajes
     WHERE TRUNC(fecha_inicio) = TRUNC(TO_DATE(:1, 'YYYY-MM-DD'))`,
    [fechaStr]
  );
  return result.rows;
}

// ============================================================================
// 5️⃣ BÚSQUEDA E ÍNDICES DE TEXTO
// ============================================================================

/**
 * EJEMPLO 14: Búsqueda case-insensitive
 * PostgreSQL: ILIKE '%valor%'
 * Oracle: LIKE con LOWER() en ambos lados
 */
export async function buscarUsuariosPorNombre(nombreBusqueda: string) {
  const result = await query(
    `SELECT id_usuario, nombre, correo
     FROM usuarios
     WHERE LOWER(nombre) LIKE LOWER(:1)
     ORDER BY nombre ASC`,
    [`%${nombreBusqueda}%`]
  );
  return result.rows;
}

/**
 * EJEMPLO 15: Búsqueda en múltiples campos
 */
export async function buscarViajes(termino: string) {
  const term = `%${termino}%`;
  const result = await query(
    `SELECT id_viaje, origen, destino, precio
     FROM viajes
     WHERE LOWER(origen) LIKE LOWER(:1)
     OR LOWER(destino) LIKE LOWER(:2)
     ORDER BY fecha_inicio DESC`,
    [term, term]
  );
  return result.rows;
}

// ============================================================================
// 6️⃣ GROUP BY Y AGGREGATES
// ============================================================================

/**
 * EJEMPLO 16: Aggregate functions
 * PostgreSQL: COUNT(*), SUM(), AVG(), MAX(), MIN()
 * Oracle: IGUAL (las mismas funciones)
 */
export async function obtenerEstadísticasConductor(conductorId: number) {
  const result = await query(
    `SELECT
       COUNT(*) AS total_viajes,
       SUM(precio) AS ingreso_total,
       AVG(precio) AS precio_promedio,
       MAX(precio) AS viaje_maximo,
       MIN(precio) AS viaje_minimo
     FROM viajes
     WHERE id_conductor = :1`,
    [conductorId]
  );
  return result.rows[0];
}

/**
 * EJEMPLO 17: GROUP BY
 * PostgreSQL: GROUP BY col
 * Oracle: GROUP BY col (igual)
 */
export async function obtenerViajesPorEstado() {
  const result = await query(
    `SELECT estado, COUNT(*) AS cantidad
     FROM viajes
     GROUP BY estado
     ORDER BY cantidad DESC`,
    []
  );
  return result.rows;
}

/**
 * EJEMPLO 18: HAVING (filtrar grupos)
 */
export async function obtenerConductoresConMasDe5Viajes() {
  const result = await query(
    `SELECT id_conductor, COUNT(*) AS cantidad_viajes
     FROM viajes
     GROUP BY id_conductor
     HAVING COUNT(*) > :1
     ORDER BY cantidad_viajes DESC`,
    [5]
  );
  return result.rows;
}

// ============================================================================
// 7️⃣ JOINS
// ============================================================================

/**
 * EJEMPLO 19: LEFT JOIN
 * PostgreSQL: LEFT JOIN tabla ON ...
 * Oracle: LEFT JOIN tabla ON ... (igual)
 */
export async function obtenerViajesConConductor() {
  const result = await query(
    `SELECT v.id_viaje, v.origen, v.destino, v.precio,
            u.nombre AS conductor_nombre, u.correo AS conductor_email
     FROM viajes v
     LEFT JOIN usuarios u ON v.id_conductor = u.id_usuario
     WHERE v.estado = :1
     ORDER BY v.fecha_inicio DESC`,
    ['activo']
  );
  return result.rows;
}

/**
 * EJEMPLO 20: INNER JOIN con múltiples condiciones
 */
export async function obtenerDetallesViaje(viajeId: number) {
  const result = await query(
    `SELECT v.id_viaje, v.origen, v.destino, v.precio, v.estado,
            c.nombre AS conductor, c.correo,
            p.nombre AS pasajero
     FROM viajes v
     INNER JOIN usuarios c ON v.id_conductor = c.id_usuario
     LEFT JOIN usuarios p ON v.id_pasajero = p.id_usuario
     WHERE v.id_viaje = :1`,
    [viajeId]
  );
  return result.rows[0] || null;
}

// ============================================================================
// 8️⃣ TRANSACCIONES
// ============================================================================

/**
 * EJEMPLO 21: Transacción múltiple
 * Si una operación falla, TODAS se revierten
 */
export async function completarViaje(viajeId: number, pasajeroId: number) {
  return transaction([
    {
      sql: `UPDATE viajes SET estado = :1, fecha_fin = SYSDATE WHERE id_viaje = :2`,
      params: ['completado', viajeId]
    },
    {
      sql: `INSERT INTO auditorias (tipo_evento, id_usuario, id_viaje, fecha)
            VALUES (:1, :2, :3, SYSDATE)`,
      params: ['VIAJE_COMPLETADO', pasajeroId, viajeId]
    },
    {
      sql: `UPDATE conductores SET calificacion = :1 WHERE id_conductor =
            (SELECT id_conductor FROM viajes WHERE id_viaje = :2)`,
      params: [4.8, viajeId]
    }
  ]);
}

// ============================================================================
// 9️⃣ CASOS ESPECIALES
// ============================================================================

/**
 * EJEMPLO 22: DISTINCT
 */
export async function obtenerOrigenesUnicos() {
  const result = await query(
    `SELECT DISTINCT origen FROM viajes ORDER BY origen ASC`,
    []
  );
  return result.rows.map((r) => r.origen);
}

/**
 * EJEMPLO 23: COALESCE (manejar NULLs)
 * PostgreSQL: COALESCE(col, 'default')
 * Oracle: COALESCE(col, 'default') (igual)
 */
export async function obtenerNombreConductor(viajeId: number) {
  const result = await query(
    `SELECT COALESCE(u.nombre, 'Sin asignar') AS nombre
     FROM viajes v
     LEFT JOIN usuarios u ON v.id_conductor = u.id_usuario
     WHERE v.id_viaje = :1`,
    [viajeId]
  );
  return result.rows[0]?.nombre || 'Desconocido';
}

/**
 * EJEMPLO 24: CASE WHEN (lógica condicional)
 */
export async function obtenerViajesConEstadoFormato() {
  const result = await query(
    `SELECT id_viaje, origen, destino,
            CASE
              WHEN estado = 'pendiente' THEN 'En espera'
              WHEN estado = 'activo' THEN 'En progreso'
              WHEN estado = 'completado' THEN 'Finalizado'
              ELSE 'Desconocido'
            END AS estado_formateado
     FROM viajes
     ORDER BY fecha_inicio DESC`,
    []
  );
  return result.rows;
}

/**
 * EJEMPLO 25: ROWNUM (obtener solo N registros)
 * PostgreSQL: LIMIT 1
 * Oracle: FETCH FIRST 1 ROW ONLY o WHERE ROWNUM <= 1
 */
export async function obtenerPrimerViaje() {
  const result = await query(
    `SELECT id_viaje, origen, destino FROM viajes WHERE ROWNUM <= 1`,
    []
  );
  return result.rows[0] || null;
}

/**
 * MEJOR: Usar FETCH FIRST (más moderno)
 */
export async function obtenerUltimoViaje() {
  const result = await query(
    `SELECT id_viaje, origen, destino FROM viajes
     ORDER BY fecha_inicio DESC
     FETCH FIRST 1 ROW ONLY`,
    []
  );
  return result.rows[0] || null;
}

// ============================================================================
// 🔟 FUNCIONES DE STRING
// ============================================================================

/**
 * EJEMPLO 26: Manipulación de strings
 * PostgreSQL: SUBSTRING(col, 1, 3)
 * Oracle: SUBSTR(col, 1, 3)
 */
export async function obtenerViajesPorPrefijo(prefijo: string) {
  const result = await query(
    `SELECT id_viaje, origen FROM viajes
     WHERE SUBSTR(UPPER(origen), 1, LENGTH(:1)) = UPPER(:2)`,
    [prefijo, prefijo]
  );
  return result.rows;
}

/**
 * EJEMPLO 27: Concatenación
 * PostgreSQL: col1 || col2
 * Oracle: col1 || col2 (igual)
 */
export async function obtenerViajeConDescripcion() {
  const result = await query(
    `SELECT id_viaje,
            origen || ' → ' || destino AS ruta,
            precio
     FROM viajes
     ORDER BY fecha_inicio DESC
     FETCH FIRST 5 ROWS ONLY`,
    []
  );
  return result.rows;
}

/**
 * EJEMPLO 28: Función INSTR (búsqueda de substring)
 * PostgreSQL: No existe, usar POSITION() o LIKE
 * Oracle: INSTR(col, 'substring')
 */
export async function buscarViajesTorres() {
  const result = await query(
    `SELECT id_viaje, origen, destino
     FROM viajes
     WHERE INSTR(UPPER(origen), 'TORRES') > 0
     OR INSTR(UPPER(destino), 'TORRES') > 0`,
    []
  );
  return result.rows;
}

// ============================================================================
// 📊 EJEMPLO COMPLETO: CRUD CON VALIDACIONES
// ============================================================================

export interface Usuario {
  id_usuario?: number;
  nombre: string;
  correo: string;
  contrasena?: string;
  id_rol: number;
  activo?: number;
}

/**
 * CRUD: Create
 */
export async function crearUsuario(usuario: Usuario) {
  // Validar
  if (!usuario.nombre || !usuario.correo) {
    throw new Error('Nombre y correo son requeridos');
  }

  // Verificar si existe
  const existe = await query(
    "SELECT id_usuario FROM usuarios WHERE LOWER(correo) = LOWER(:1)",
    [usuario.correo]
  );

  if (existe.rows.length > 0) {
    throw new Error('El correo ya está registrado');
  }

  // Insertar
  await query(
    `INSERT INTO usuarios (nombre, correo, contrasena, id_rol, activo, created_at)
     VALUES (:1, :2, :3, :4, :5, SYSDATE)`,
    [usuario.nombre, usuario.correo, usuario.contrasena || '', usuario.id_rol || 1, 1]
  );

  // Obtener y devolver
  const result = await query(
    "SELECT id_usuario, nombre, correo, id_rol FROM usuarios WHERE LOWER(correo) = LOWER(:1)",
    [usuario.correo]
  );

  return result.rows[0];
}

/**
 * CRUD: Read
 */
export async function obtenerUsuario(userId: number) {
  const result = await query(
    "SELECT id_usuario, nombre, correo, id_rol, activo FROM usuarios WHERE id_usuario = :1",
    [userId]
  );
  return result.rows[0] || null;
}

/**
 * CRUD: Update
 */
export async function actualizarUsuario(userId: number, usuario: Partial<Usuario>) {
  const updates: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  if (usuario.nombre !== undefined) {
    updates.push(`nombre = :${paramIndex}`);
    params.push(usuario.nombre);
    paramIndex++;
  }

  if (usuario.correo !== undefined) {
    updates.push(`correo = :${paramIndex}`);
    params.push(usuario.correo);
    paramIndex++;
  }

  if (usuario.activo !== undefined) {
    updates.push(`activo = :${paramIndex}`);
    params.push(usuario.activo);
    paramIndex++;
  }

  if (updates.length === 0) return 0;

  updates.push(`updated_at = SYSDATE`);

  params.push(userId);

  const result = await query(
    `UPDATE usuarios SET ${updates.join(', ')} WHERE id_usuario = :${paramIndex}`,
    params
  );

  return result.rowCount;
}

/**
 * CRUD: Delete
 */
export async function eliminarUsuario(userId: number) {
  const result = await query(
    "DELETE FROM usuarios WHERE id_usuario = :1",
    [userId]
  );
  return result.rowCount;
}

// ============================================================================
// 🚀 ¡LISTO PARA USAR!
// ============================================================================

/**
 * Importa y usa estos ejemplos en tus componentes:
 *
 * import { obtenerViajesPaginados, buscarUsuariosPorNombre } from '@/EJEMPLOS_ORACLE';
 *
 * const viajes = await obtenerViajesPaginados(1, 10);
 * const usuarios = await buscarUsuariosPorNombre("Juan");
 */
