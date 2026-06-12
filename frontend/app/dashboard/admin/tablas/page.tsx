import Link from "next/link";
import { ChevronRight, Database } from "lucide-react";

const tablas = [
  {
    id: "tipos-roles",
    nombre: "Tipos de Roles",
    descripcion: "Gestiona los roles de usuario (PASAJERO, CONDUCTOR, ADMIN)",
    icon: "👤",
    color: "from-blue-600 to-blue-500",
    bgColor: "from-blue-600/15 to-blue-500/10",
  },
  {
    id: "ciudades",
    nombre: "Ciudades",
    descripcion: "Gestiona las ciudades disponibles en la plataforma",
    icon: "🏙️",
    color: "from-green-600 to-green-500",
    bgColor: "from-green-600/15 to-green-500/10",
  },
  {
    id: "estados-pago",
    nombre: "Estados de Pago",
    descripcion: "Gestiona los estados de los pagos",
    icon: "💳",
    color: "from-yellow-600 to-yellow-500",
    bgColor: "from-yellow-600/15 to-yellow-500/10",
  },
  {
    id: "estados-reserva",
    nombre: "Estados de Reserva",
    descripcion: "Gestiona los estados de las reservas",
    icon: "📅",
    color: "from-purple-600 to-purple-500",
    bgColor: "from-purple-600/15 to-purple-500/10",
  },
  {
    id: "estados-viaje",
    nombre: "Estados de Viaje",
    descripcion: "Gestiona los estados de los viajes",
    icon: "🚗",
    color: "from-red-600 to-red-500",
    bgColor: "from-red-600/15 to-red-500/10",
  },
  {
    id: "marcas-vehiculos",
    nombre: "Marcas de Vehículos",
    descripcion: "Gestiona las marcas de vehículos disponibles",
    icon: "🚙",
    color: "from-cyan-600 to-cyan-500",
    bgColor: "from-cyan-600/15 to-cyan-500/10",
  },
  {
    id: "metodos-pago",
    nombre: "Métodos de Pago",
    descripcion: "Gestiona los métodos de pago disponibles",
    icon: "💰",
    color: "from-pink-600 to-pink-500",
    bgColor: "from-pink-600/15 to-pink-500/10",
  },
];

export default function TablasPage() {
  return (
    <div className="space-y-8">
      {/* Header Section with Gradient Background */}
      <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-(--accent-600)/10 to-(--violet-500)/5 border border-(--border) p-8 md:p-10 animate-fade-in">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-(--accent-400) to-(--violet-400) bg-clip-text text-transparent mb-2">
              Gestión de Tablas Tipo
            </h1>
            <p className="text-(--text-secondary) text-base">
              Administra las 7 tablas de referencia del sistema desde aquí
            </p>
          </div>
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-(--accent-600)/20 border border-(--accent-500)/40">
            <Database className="h-6 w-6 text-(--accent-500)" />
            <span className="text-lg font-bold text-(--accent-400)">{tablas.length}</span>
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="rounded-xl border-2 border-dashed border-(--accent-500)/30 bg-gradient-to-r from-(--accent-600)/5 to-(--violet-500)/5 p-5 animate-fade-in">
        <p className="text-sm text-(--text-secondary) flex items-center gap-2">
          <span className="text-lg">💡</span>
          Selecciona una tabla de abajo o utiliza el menú lateral para gestionar los registros
        </p>
      </div>

      {/* Tablas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5">
        {tablas.map((tabla, idx) => (
          <Link
            key={tabla.id}
            href={`/dashboard/admin/tablas/${tabla.id}`}
            className="group h-full animate-fade-in"
            style={{ animationDelay: `${idx * 0.1}s` }}
          >
            <div className={`h-full rounded-2xl bg-gradient-to-br ${tabla.bgColor} border border-(--border) p-6 transition-all duration-300 hover:border-(--accent-500)/50 hover:shadow-xl hover:shadow-(--accent-600)/20 hover:-translate-y-2 cursor-pointer overflow-hidden relative`}>
              {/* Background accent */}
              <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full bg-gradient-to-br ${tabla.color} opacity-10 blur-2xl group-hover:opacity-20 transition-opacity`} />

              {/* Content */}
              <div className="relative z-10 flex flex-col h-full gap-4">
                <div className="flex items-start justify-between">
                  <span className="text-5xl group-hover:scale-110 transition-transform duration-300">
                    {tabla.icon}
                  </span>
                  <ChevronRight className="text-(--text-secondary) group-hover:text-(--accent-500) transition-all duration-300 group-hover:translate-x-1" />
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-bold text-(--text) mb-2 group-hover:text-(--accent-400) transition-colors">
                    {tabla.nombre}
                  </h3>
                  <p className="text-sm text-(--text-secondary) line-clamp-2">
                    {tabla.descripcion}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-(--accent-500) opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Abrir tabla</span>
                  <ChevronRight size={14} />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Footer Message */}
      <div className="rounded-2xl bg-gradient-to-r from-(--accent-600)/10 to-(--violet-500)/5 border border-(--border) p-8 text-center animate-fade-in">
        <p className="text-(--text-secondary) font-medium mb-2">
          ✨ Todas las tablas están completamente conectadas y funcionales
        </p>
        <p className="text-sm text-(--text-subtle)">
          Haz click en cualquier tarjeta para gestionar registros, agregar nuevos datos o editar información existente
        </p>
      </div>
    </div>
  );
}
