/**
 * Mock store en memoria — sustituye a Oracle para que el proyecto funcione
 * sin requerir base de datos. Todo vive aquí mientras corra el proceso Node.
 *
 * Reinicia el servidor → se pierden los cambios (es lo esperado en modo demo).
 */

import bcrypt from "bcryptjs";

export type Role = "admin" | "conductor" | "pasajero";

// ============================================================================
// Tipos
// ============================================================================

export interface MockUser {
  id_usuario: number;
  nombre: string;
  correo: string;
  contrasena: string; // bcrypt hash
  rol: Role;
  activo: boolean;
  telefono?: string | null;
  tipo_documento?: string | null;
  documento?: string | null;
  ciudad?: string | null;
  departamento?: string | null;
  codigo_postal?: string | null;
  direccion?: string | null;
  genero?: string | null;
  fecha_nacimiento?: string | null;
}

export interface MockVehiculo {
  id_vehiculo: number;
  id_conductor: number;
  id_marca: number;
  marca: string;
  modelo: string;
  placa: string;
  anio: number | null;
  color: string | null;
  capacidad: number;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface MockViaje {
  id_viaje: number;
  id_conductor: number;
  origen: string;
  destino: string;
  precio: number;
  cupos_total: number;
  cupos_disponibles: number;
  fecha_inicio: string; // ISO
  id_estado_viaje: number;
  estado_nombre: string;
  conductor: string; // nombre denormalizado
  created_at: string;
}

export interface MockReserva {
  id_reserva: number;
  id_viaje: number;
  id_pasajero: number;
  id_estado_reserva: number;
  estado_reserva: string;
  // datos denormalizados para listar fácil
  origen: string;
  destino: string;
  precio: number;
  fecha_inicio: string;
  conductor: string;
}

export interface MockSolicitudCambioRol {
  id_solicitud: number;
  id_usuario: number;
  nombre: string;
  correo: string;
  telefono?: string | null;
  motivo: string;
  estado: "pendiente" | "aprobada" | "rechazada" | "cancelada";
  fecha_solicitud: string;
  fecha_resolucion?: string | null;
  motivo_rechazo?: string | null;
}

// ============================================================================
// Catálogos (no se modifican)
// ============================================================================

export const ciudades = [
  { id_ciudad: 1, nombre: "Bogotá", departamento: "Cundinamarca" },
  { id_ciudad: 2, nombre: "Medellín", departamento: "Antioquia" },
  { id_ciudad: 3, nombre: "Cali", departamento: "Valle del Cauca" },
  { id_ciudad: 4, nombre: "Barranquilla", departamento: "Atlántico" },
  { id_ciudad: 5, nombre: "Cartagena", departamento: "Bolívar" },
  { id_ciudad: 6, nombre: "Bucaramanga", departamento: "Santander" },
  { id_ciudad: 7, nombre: "Pereira", departamento: "Risaralda" },
  { id_ciudad: 8, nombre: "Manizales", departamento: "Caldas" },
];

export const tiposRoles = [
  { id_rol: 1, nombre: "admin" },
  { id_rol: 2, nombre: "conductor" },
  { id_rol: 3, nombre: "pasajero" },
];

export const marcasVehiculos = [
  { id_marca: 1, nombre: "Toyota" },
  { id_marca: 2, nombre: "Chevrolet" },
  { id_marca: 3, nombre: "Renault" },
  { id_marca: 4, nombre: "Mazda" },
  { id_marca: 5, nombre: "Hyundai" },
  { id_marca: 6, nombre: "Nissan" },
  { id_marca: 7, nombre: "Kia" },
];

export const estadosViaje = [
  { id_estado: 1, nombre: "disponible" },
  { id_estado: 2, nombre: "en_curso" },
  { id_estado: 3, nombre: "completado" },
  { id_estado: 4, nombre: "cancelado" },
];

export const estadosReserva = [
  { id_estado: 1, nombre: "pendiente" },
  { id_estado: 2, nombre: "confirmada" },
  { id_estado: 3, nombre: "completada" },
  { id_estado: 4, nombre: "cancelada" },
];

// ============================================================================
// Stores mutables
// ============================================================================

// Seed: 3 usuarios de prueba con contraseñas bcrypt pre-hasheadas
// (admin@test.com/admin123, conductor@test.com/conductor123, pasajero@test.com/pasajero123)
function seedHash(plain: string): string {
  return bcrypt.hashSync(plain, 10);
}

export const usuarios: MockUser[] = [
  {
    id_usuario: 1,
    nombre: "Admin Demo",
    correo: "admin@test.com",
    contrasena: seedHash("admin123"),
    rol: "admin",
    activo: true,
    telefono: "+57 300 1111111",
    ciudad: "Bogotá",
    departamento: "Cundinamarca",
  },
  {
    id_usuario: 2,
    nombre: "Conductor Demo",
    correo: "conductor@test.com",
    contrasena: seedHash("conductor123"),
    rol: "conductor",
    activo: true,
    telefono: "+57 300 2222222",
    ciudad: "Medellín",
    departamento: "Antioquia",
  },
  {
    id_usuario: 3,
    nombre: "Pasajero Demo",
    correo: "pasajero@test.com",
    contrasena: seedHash("pasajero123"),
    rol: "pasajero",
    activo: true,
    telefono: "+57 300 3333333",
    ciudad: "Cali",
    departamento: "Valle del Cauca",
  },
];

export const vehiculos: MockVehiculo[] = [
  {
    id_vehiculo: 1,
    id_conductor: 2,
    id_marca: 1,
    marca: "Toyota",
    modelo: "Corolla",
    placa: "ABC123",
    anio: 2022,
    color: "Blanco",
    capacidad: 4,
    activo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

function isoIn(daysFromNow: number, hours: number, minutes = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString().slice(0, 19); // YYYY-MM-DDTHH:mm:ss
}

export const viajes: MockViaje[] = [
  {
    id_viaje: 1,
    id_conductor: 2,
    origen: "Bogotá",
    destino: "Medellín",
    precio: 25000,
    cupos_total: 4,
    cupos_disponibles: 3,
    fecha_inicio: isoIn(2, 8, 0),
    id_estado_viaje: 1,
    estado_nombre: "disponible",
    conductor: "Conductor Demo",
    created_at: new Date().toISOString(),
  },
  {
    id_viaje: 2,
    id_conductor: 2,
    origen: "Bogotá",
    destino: "Cali",
    precio: 30000,
    cupos_total: 4,
    cupos_disponibles: 2,
    fecha_inicio: isoIn(3, 7, 30),
    id_estado_viaje: 1,
    estado_nombre: "disponible",
    conductor: "Conductor Demo",
    created_at: new Date().toISOString(),
  },
  {
    id_viaje: 3,
    id_conductor: 2,
    origen: "Bogotá",
    destino: "Cartagena",
    precio: 45000,
    cupos_total: 4,
    cupos_disponibles: 4,
    fecha_inicio: isoIn(4, 6, 0),
    id_estado_viaje: 1,
    estado_nombre: "disponible",
    conductor: "Conductor Demo",
    created_at: new Date().toISOString(),
  },
  {
    id_viaje: 4,
    id_conductor: 2,
    origen: "Medellín",
    destino: "Cali",
    precio: 28000,
    cupos_total: 4,
    cupos_disponibles: 2,
    fecha_inicio: isoIn(5, 9, 30),
    id_estado_viaje: 1,
    estado_nombre: "disponible",
    conductor: "Conductor Demo",
    created_at: new Date().toISOString(),
  },
];

export const reservas: MockReserva[] = [
  {
    id_reserva: 1,
    id_viaje: 1,
    id_pasajero: 3,
    id_estado_reserva: 3,
    estado_reserva: "completada",
    origen: "Bogotá",
    destino: "Bucaramanga",
    precio: 22000,
    fecha_inicio: isoIn(-9, 10, 0),
    conductor: "Conductor Demo",
  },
];

export const solicitudesCambioRol: MockSolicitudCambioRol[] = [];

// ============================================================================
// Auto-incrementos
// ============================================================================

let nextUserId = usuarios.length + 1;
let nextVehiculoId = vehiculos.length + 1;
let nextViajeId = viajes.length + 1;
let nextReservaId = reservas.length + 1;
let nextSolicitudId = 1;

export const nextId = {
  user: () => nextUserId++,
  vehiculo: () => nextVehiculoId++,
  viaje: () => nextViajeId++,
  reserva: () => nextReservaId++,
  solicitud: () => nextSolicitudId++,
};

// ============================================================================
// Helpers de consulta
// ============================================================================

export function findUserById(id: number): MockUser | undefined {
  return usuarios.find((u) => u.id_usuario === id);
}

export function findUserByEmail(correo: string): MockUser | undefined {
  const c = String(correo || "").toLowerCase();
  return usuarios.find((u) => u.correo.toLowerCase() === c);
}

export function findVehiculosByConductor(id_conductor: number): MockVehiculo[] {
  return vehiculos.filter((v) => v.id_conductor === id_conductor);
}

export function findReservasByPasajero(id_pasajero: number): MockReserva[] {
  return reservas.filter((r) => r.id_pasajero === id_pasajero);
}

export function findSolicitudesByUsuario(id_usuario: number): MockSolicitudCambioRol[] {
  return solicitudesCambioRol
    .filter((s) => s.id_usuario === id_usuario)
    .sort((a, b) => b.fecha_solicitud.localeCompare(a.fecha_solicitud));
}

export function findSolicitudesPendientes(): MockSolicitudCambioRol[] {
  return solicitudesCambioRol
    .filter((s) => s.estado === "pendiente")
    .sort((a, b) => b.fecha_solicitud.localeCompare(a.fecha_solicitud));
}

export function findViajesDisponibles(filtros: {
  origen?: string;
  destino?: string;
  fecha?: string;
}): MockViaje[] {
  return viajes.filter((v) => {
    if (v.cupos_disponibles <= 0) return false;
    if (!["disponible", "programado"].includes(v.estado_nombre.toLowerCase())) return false;
    if (filtros.origen && !v.origen.toLowerCase().includes(filtros.origen.toLowerCase())) return false;
    if (filtros.destino && !v.destino.toLowerCase().includes(filtros.destino.toLowerCase()))
      return false;
    if (filtros.fecha && !v.fecha_inicio.startsWith(filtros.fecha)) return false;
    return true;
  });
}

/** Quita el campo `contrasena` antes de devolver a clientes. */
export function safeUser(u: MockUser): Omit<MockUser, "contrasena"> {
  const { contrasena: _ignored, ...rest } = u;
  return rest;
}
