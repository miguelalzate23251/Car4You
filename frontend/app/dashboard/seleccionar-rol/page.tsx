"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import CursorGlow from "@/components/CursorGlow";
import { useState } from "react";

export default function SeleccionarRolPage() {
  const router = useRouter();
  const [hoveredRole, setHoveredRole] = useState<string | null>(null);

  const roles = [
    {
      id: "admin",
      title: "Administrador",
      description: "Gestiona la plataforma, usuarios y métricas globales de forma centralizada.",
      icon: "⚙️",
      color: "from-red-600 to-red-500",
      path: "/dashboard/admin",
      features: ["Gestión de usuarios", "Métricas", "Reportes"],
    },
    {
      id: "conductor",
      title: "Conductor",
      description: "Comparte tu vehículo y gana dinero extra compartiendo viajes.",
      icon: "🚗",
      color: "from-blue-600 to-blue-500",
      path: "/dashboard/conductor",
      features: ["Mis viajes", "Ganancias", "Perfil"],
    },
    {
      id: "pasajero",
      title: "Pasajero",
      description: "Busca y reserva viajes seguros a precios accesibles.",
      icon: "👤",
      color: "from-indigo-600 to-indigo-500",
      path: "/dashboard/pasajero",
      features: ["Buscar viajes", "Mis reservas", "Pagos"],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-indigo-950 to-black text-white overflow-hidden relative">
      {/* Animated gradient background */}
      <div className="absolute inset-0 -z-20">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      <CursorGlow />

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-black/30 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="text-2xl font-bold hover:opacity-80 transition-opacity">
            Car<span className="bg-gradient-to-r from-indigo-400 to-indigo-300 bg-clip-text text-transparent">4You</span>
          </Link>

          {/* Logout Button */}
          <button
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              router.push("/");
            }}
            className="px-6 py-2 rounded-lg border border-red-500/50 text-red-400 font-semibold hover:border-red-500 hover:bg-red-500/10 transition-all duration-300 text-sm"
          >
            Cerrar Sesión
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-32 pb-20">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl -z-10 opacity-20"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl -z-10 opacity-20"></div>

        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            Selecciona tu Rol
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Elige cómo deseas acceder a Car4You
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
          {roles.map((role) => (
            <Link
              key={role.id}
              href={role.path}
              onMouseEnter={() => setHoveredRole(role.id)}
              onMouseLeave={() => setHoveredRole(null)}
              className={`group relative p-8 rounded-3xl backdrop-blur-xl border transition-all duration-300 cursor-pointer transform hover:scale-105 ${
                hoveredRole === role.id
                  ? `bg-gradient-to-br ${role.color} bg-opacity-20 border-white/30 shadow-2xl shadow-${role.id}-600/50`
                  : "bg-white/5 border-white/10 hover:border-white/20"
              }`}
            >
              {/* Icon */}
              <div className="text-6xl mb-6 transform group-hover:scale-110 transition-transform">
                {role.icon}
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold mb-3">{role.title}</h3>

              {/* Description */}
              <p className="text-gray-400 mb-6 text-sm leading-relaxed">
                {role.description}
              </p>

              {/* Features */}
              <ul className="space-y-2 mb-6">
                {role.features.map((feature, idx) => (
                  <li key={idx} className="text-gray-300 text-sm flex items-center">
                    <span className="w-2 h-2 bg-indigo-400 rounded-full mr-2"></span>
                    {feature}
                  </li>
                ))}
              </ul>

              {/* Button */}
              <div className={`mt-6 inline-block px-6 py-3 rounded-xl font-semibold transition-all duration-300 bg-gradient-to-r ${role.color} text-white group-hover:shadow-lg group-hover:shadow-${role.id}-600/50`}>
                Entrar como {role.title}
              </div>

              {/* Gradient overlay on hover */}
              <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${role.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300 -z-10`}></div>
            </Link>
          ))}
        </div>

        {/* Bottom info */}
        <div className="mt-16 text-center text-gray-400">
          <p className="text-sm">¿Quieres cambiar de rol? Selecciona uno arriba para continuar.</p>
        </div>
      </section>
    </div>
  );
}
