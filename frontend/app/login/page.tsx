"use client";

import { Suspense } from "react";
import LoginForm from "./form";
import Link from "next/link";
import { ArrowLeft, Shield, Coins, Users, Car } from "lucide-react";
import RouteMap from "../../components/RouteMap";

const features = [
  { icon: Shield, text: "Usuarios verificados y viajes seguros" },
  { icon: Coins, text: "Ahorra hasta 60% compartiendo el camino" },
  { icon: Users, text: "Una comunidad de miles de viajeros" },
];

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full grid lg:grid-cols-2">
      {/* ── Panel de marca (oscuro elegante, texto blanco nítido) ── */}
      <aside
        className="relative hidden lg:flex flex-col justify-between p-10 xl:p-14 overflow-hidden text-white"
        style={{
          background:
            "radial-gradient(circle at 18% 12%, rgba(99,102,241,0.38), transparent 46%), radial-gradient(circle at 88% 85%, rgba(34,211,238,0.22), transparent 48%), linear-gradient(160deg, #1E1B4B 0%, #131229 45%, #0B1020 100%)",
        }}
      >
        {/* rejilla sutil */}
        <div className="absolute inset-0 map-bg opacity-30" aria-hidden="true" />

        {/* Top: logo + botón volver (pastilla) */}
        <div className="relative flex items-center justify-between gap-4 flex-wrap">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0" aria-label="Car4You inicio">
            <span className="grid place-items-center h-10 w-10 rounded-xl shrink-0 group-hover:scale-105 transition-transform" style={{ background: "var(--gradient-route)" }}>
              <Car className="w-5 h-5 text-white" />
            </span>
            <span className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>Car4You</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 backdrop-blur-sm transition-all hover:-translate-y-0.5"
          >
            <ArrowLeft className="w-4 h-4" /> Volver al inicio
          </Link>
        </div>

        {/* Centro: mapa */}
        <div className="relative my-8 w-full max-w-sm mx-auto">
          <RouteMap />
        </div>

        {/* Bottom: titular + beneficios (texto blanco, alto contraste) */}
        <div className="relative max-w-md">
          <h2 className="text-white mb-6 font-bold leading-tight" style={{ fontSize: "clamp(1.6rem,2.2vw,2.1rem)" }}>
            Tu viaje continúa con{" "}
            <span style={{ color: "#7DD3FC" }}>Car4You</span>
          </h2>
          <ul className="space-y-4">
            {features.map((item, i) => (
              <li key={i} className="flex items-center gap-3.5 text-[0.95rem] font-medium text-white">
                <span className="grid place-items-center h-10 w-10 rounded-xl bg-white/10 border border-white/20 backdrop-blur-sm shrink-0">
                  <item.icon className="w-[18px] h-[18px]" style={{ color: "#7DD3FC" }} />
                </span>
                <span className="text-white/90">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* ── Formulario ── */}
      <main className="relative flex items-center justify-center p-6 sm:p-12 bg-(--bg)">
        {/* Botón volver (solo móvil) — pastilla destacada */}
        <Link
          href="/"
          className="lg:hidden absolute top-5 left-5 inline-flex items-center gap-2 rounded-full bg-(--bg-secondary) border border-(--border) px-4 py-2 text-sm font-semibold text-(--text) shadow-md hover:border-(--border-accent) hover:text-(--accent-400) transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Inicio
        </Link>

        <Suspense fallback={<div className="text-(--text-secondary)">Cargando...</div>}>
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}
