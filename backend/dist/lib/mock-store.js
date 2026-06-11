"use strict";
/**
 * Mock store en memoria — sustituye a Oracle para que el proyecto funcione
 * sin requerir base de datos. Todo vive aquí mientras corra el proceso Node.
 *
 * Reinicia el servidor → se pierden los cambios (es lo esperado en modo demo).
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.nextId = exports.solicitudesCambioRol = exports.reservas = exports.viajes = exports.vehiculos = exports.usuarios = exports.estadosReserva = exports.estadosViaje = exports.marcasVehiculos = exports.tiposRoles = exports.ciudades = void 0;
exports.findUserById = findUserById;
exports.findUserByEmail = findUserByEmail;
exports.findVehiculosByConductor = findVehiculosByConductor;
exports.findReservasByPasajero = findReservasByPasajero;
exports.findSolicitudesByUsuario = findSolicitudesByUsuario;
exports.findSolicitudesPendientes = findSolicitudesPendientes;
exports.findViajesDisponibles = findViajesDisponibles;
exports.safeUser = safeUser;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
// ============================================================================
// Catálogos (no se modifican)
// ============================================================================
exports.ciudades = [
    { id_ciudad: 1, nombre: "Bogotá", departamento: "Cundinamarca" },
    { id_ciudad: 2, nombre: "Medellín", departamento: "Antioquia" },
    { id_ciudad: 3, nombre: "Cali", departamento: "Valle del Cauca" },
    { id_ciudad: 4, nombre: "Barranquilla", departamento: "Atlántico" },
    { id_ciudad: 5, nombre: "Cartagena", departamento: "Bolívar" },
    { id_ciudad: 6, nombre: "Bucaramanga", departamento: "Santander" },
    { id_ciudad: 7, nombre: "Pereira", departamento: "Risaralda" },
    { id_ciudad: 8, nombre: "Manizales", departamento: "Caldas" },
];
exports.tiposRoles = [
    { id_rol: 1, nombre: "admin" },
    { id_rol: 2, nombre: "conductor" },
    { id_rol: 3, nombre: "pasajero" },
];
exports.marcasVehiculos = [
    { id_marca: 1, nombre: "Toyota" },
    { id_marca: 2, nombre: "Chevrolet" },
    { id_marca: 3, nombre: "Renault" },
    { id_marca: 4, nombre: "Mazda" },
    { id_marca: 5, nombre: "Hyundai" },
    { id_marca: 6, nombre: "Nissan" },
    { id_marca: 7, nombre: "Kia" },
];
exports.estadosViaje = [
    { id_estado: 1, nombre: "disponible" },
    { id_estado: 2, nombre: "en_curso" },
    { id_estado: 3, nombre: "completado" },
    { id_estado: 4, nombre: "cancelado" },
];
exports.estadosReserva = [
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
function seedHash(plain) {
    return bcryptjs_1.default.hashSync(plain, 10);
}
exports.usuarios = [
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
exports.vehiculos = [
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
function isoIn(daysFromNow, hours, minutes = 0) {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    d.setHours(hours, minutes, 0, 0);
    return d.toISOString().slice(0, 19); // YYYY-MM-DDTHH:mm:ss
}
exports.viajes = [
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
exports.reservas = [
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
exports.solicitudesCambioRol = [];
// ============================================================================
// Auto-incrementos
// ============================================================================
let nextUserId = exports.usuarios.length + 1;
let nextVehiculoId = exports.vehiculos.length + 1;
let nextViajeId = exports.viajes.length + 1;
let nextReservaId = exports.reservas.length + 1;
let nextSolicitudId = 1;
exports.nextId = {
    user: () => nextUserId++,
    vehiculo: () => nextVehiculoId++,
    viaje: () => nextViajeId++,
    reserva: () => nextReservaId++,
    solicitud: () => nextSolicitudId++,
};
// ============================================================================
// Helpers de consulta
// ============================================================================
function findUserById(id) {
    return exports.usuarios.find((u) => u.id_usuario === id);
}
function findUserByEmail(correo) {
    const c = String(correo || "").toLowerCase();
    return exports.usuarios.find((u) => u.correo.toLowerCase() === c);
}
function findVehiculosByConductor(id_conductor) {
    return exports.vehiculos.filter((v) => v.id_conductor === id_conductor);
}
function findReservasByPasajero(id_pasajero) {
    return exports.reservas.filter((r) => r.id_pasajero === id_pasajero);
}
function findSolicitudesByUsuario(id_usuario) {
    return exports.solicitudesCambioRol
        .filter((s) => s.id_usuario === id_usuario)
        .sort((a, b) => b.fecha_solicitud.localeCompare(a.fecha_solicitud));
}
function findSolicitudesPendientes() {
    return exports.solicitudesCambioRol
        .filter((s) => s.estado === "pendiente")
        .sort((a, b) => b.fecha_solicitud.localeCompare(a.fecha_solicitud));
}
function findViajesDisponibles(filtros) {
    return exports.viajes.filter((v) => {
        if (v.cupos_disponibles <= 0)
            return false;
        if (!["disponible", "programado"].includes(v.estado_nombre.toLowerCase()))
            return false;
        if (filtros.origen && !v.origen.toLowerCase().includes(filtros.origen.toLowerCase()))
            return false;
        if (filtros.destino && !v.destino.toLowerCase().includes(filtros.destino.toLowerCase()))
            return false;
        if (filtros.fecha && !v.fecha_inicio.startsWith(filtros.fecha))
            return false;
        return true;
    });
}
/** Quita el campo `contrasena` antes de devolver a clientes. */
function safeUser(u) {
    const { contrasena: _ignored, ...rest } = u;
    return rest;
}
//# sourceMappingURL=mock-store.js.map