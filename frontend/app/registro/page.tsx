"use client";

import { useState } from "react";
import RegisterForm from "./form";
import Link from "next/link";
import { ArrowLeft, Car } from "lucide-react";
import { type TipoCuenta } from "@/lib/roles";
import RobiSvg, { type RobiMood } from "@/components/RobiSvg";

export default function RegistroPage() {
  const [tipoCuenta, setTipoCuenta] = useState<TipoCuenta>("pasajero");

  // Robi's mood and tip based on selected role
  let robiMood: RobiMood = "saludo";
  let robiTip = "";

  if (tipoCuenta === "pasajero") {
    robiMood = "feliz";
    robiTip = "¡Genial! Como pasajero podrás encontrar viajes rápidos y seguros 🚗";
  } else if (tipoCuenta === "conductor") {
    robiMood = "wink";
    robiTip = "¡Excelente! Como conductor ganarás dinero compartiendo tu ruta 🛣️";
  } else if (tipoCuenta === "admin") {
    robiMood = "idle";
    robiTip = "Modo administrador. Con un gran poder viene una gran responsabilidad 🛡️";
  }

  return (
    <div className="min-h-screen w-full flex flex-col relative overflow-hidden text-(--text)">
      {/* Fondo ambiente - Estrellas animadas */}
      <div className="fixed inset-0 -z-20 pointer-events-none overflow-hidden bg-(--bg)" aria-hidden="true">
        {/* Gradientes de mesh animados */}
        <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full animate-mesh-move"
          style={{ background: "radial-gradient(circle, rgba(34,211,238,0.06) 0%, transparent 70%)" }} />
        <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] rounded-full animate-mesh-move"
          style={{ background: "radial-gradient(circle, rgba(168,85,247,0.05) 0%, transparent 70%)", animationDelay: "5s" }} />
        <div className="absolute bottom-0 right-1/3 w-[400px] h-[400px] rounded-full animate-mesh-move"
          style={{ background: "radial-gradient(circle, rgba(99,102,241,0.05) 0%, transparent 70%)", animationDelay: "10s" }} />

        {/* Estrellas/partículas animadas */}
        {[...Array(60)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-pulse"
            style={{
              width: Math.random() * 3 + 1 + "px",
              height: Math.random() * 3 + 1 + "px",
              left: Math.random() * 100 + "%",
              top: Math.random() * 100 + "%",
              backgroundColor: ["#ffffff", "#22d3ee", "#a78bfa", "#818cf8"][Math.floor(Math.random() * 4)],
              opacity: Math.random() * 0.7 + 0.3,
              animation: `twinkle ${Math.random() * 3 + 2}s infinite`,
              animationDelay: Math.random() * 2 + "s"
            }}
          />
        ))}
      </div>

      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }
      `}</style>

      {/* Top: logo + volver */}
      <header className="relative w-full flex items-center justify-between p-6 md:p-8 z-20">
        <Link href="/" className="flex items-center gap-3 group shrink-0" aria-label="Car4You inicio">
          <span
            className="grid place-items-center h-12 w-12 rounded-xl shrink-0 group-hover:rotate-12 transition-all duration-300 shadow-accent-strong"
            style={{ background: "var(--gradient-route)" }}
          >
            <Car className="w-6 h-6 text-white" />
          </span>
          <span className="text-2xl font-bold tracking-tight text-(--text) drop-shadow-sm" style={{ fontFamily: "var(--font-display)" }}>
            Car4You
          </span>
        </Link>

        {/* Botón volver - Car4You style */}
        <Link
          href="/"
          className="group relative inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full font-semibold text-sm text-white transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
          style={{
            background: "var(--gradient-route)",
            boxShadow: "0 0 0 1px rgba(99,102,241,0.4), 0 4px 15px rgba(99,102,241,0.35)",
          }}
          onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 0 0 1px rgba(99,102,241,0.7), 0 6px 25px rgba(99,102,241,0.55), 0 0 40px rgba(34,211,238,0.2)")}
          onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 0 1px rgba(99,102,241,0.4), 0 4px 15px rgba(99,102,241,0.35)")}
        >
          {/* Shimmer sweep */}
          <div className="absolute inset-0 rounded-full overflow-hidden">
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out bg-linear-to-r from-transparent via-white/25 to-transparent" />
          </div>
          {/* Glow ring al hover */}
          <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.2)" }} />
          <ArrowLeft className="w-4 h-4 relative z-10 group-hover:-translate-x-1 transition-transform duration-200" />
          <span className="relative z-10 hidden sm:inline">Volver al Inicio</span>
          <span className="relative z-10 sm:hidden">Volver</span>
        </Link>
      </header>

      {/* Main Content Area */}
      <main className="relative flex-1 flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-16 p-6 z-10 w-full max-w-7xl mx-auto">
        
        {/* Lado del Formulario (Izquierda) */}
        <div className="flex-1 w-full max-w-md relative group perspective-1000 order-2 lg:order-1">
          {/* Glow effect detrás del form */}
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-cyan-500/10 blur-[80px] rounded-full pointer-events-none transition-opacity duration-500 opacity-50 group-hover:opacity-100" />
          <RegisterForm tipoCuenta={tipoCuenta} onTipoChange={setTipoCuenta} />
        </div>

        {/* Lado de Robi (Derecha) con panel visual */}
        <div className="hidden lg:flex lg:flex-1 lg:flex-col lg:items-center lg:justify-center lg:w-full lg:max-w-sm lg:lg:max-w-lg lg:gap-8 lg:transition-all lg:duration-500 lg:order-1 lg:order-2 lg:p-10 lg:rounded-2xl lg:relative lg:overflow-hidden"
          style={{
            background: "radial-gradient(circle at 18% 12%, rgba(99,102,241,0.25), transparent 46%), radial-gradient(circle at 88% 85%, rgba(34,211,238,0.15), transparent 48%), linear-gradient(160deg, rgba(30, 27, 75, 0.4) 0%, rgba(19, 18, 41, 0.4) 45%, rgba(11, 16, 32, 0.4) 100%)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.1)"
          }}>
          {/* Rejilla decorativa */}
          <div className="absolute inset-0 map-bg opacity-10" aria-hidden="true" />
          <div className="relative flex flex-col items-center justify-center gap-8">
            {/* Burbuja de diálogo dinámica */}
            <div className="relative w-full max-w-md animate-fade-in-up transition-all duration-300">
              <div
                key={robiTip}
                className="rounded-3xl rounded-bl-sm glass-panel border border-(--border-accent)/50 p-6 text-center shadow-xl"
              >
                <p className="text-lg font-medium leading-snug m-0 text-white/90">{robiTip}</p>
              </div>
              {/* Triángulo pointer */}
              <div
                className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-0 h-0"
                style={{
                  borderLeft: "12px solid transparent",
                  borderRight: "12px solid transparent",
                  borderTop: "12px solid var(--bg-card)",
                }}
              />
            </div>

            {/* Robi SVG interactivo */}
            <div
              className="w-56 h-56 transition-all duration-500 ease-out animate-float-gentle"
              style={{
                filter: "drop-shadow(0 0 60px rgba(99,102,241,0.4))",
                animation: "float-gentle 4s ease-in-out infinite"
              }}
            >
              <RobiSvg mood={robiMood} />
            </div>
          </div>

          {/* Footer del panel */}
          <div className="relative text-center mt-8 space-y-2 border-t border-white/10 pt-6">
            <p className="text-sm font-semibold text-white/90">
              Robi te guía en cada paso
            </p>
            <p className="text-xs text-white/60">
              Tu registro es rápido y seguro
            </p>
          </div>
        </div>

        {/* Lado de Robi MÓVIL (sin panel) */}
        <div className="flex lg:hidden flex-1 flex-col items-center justify-center w-full max-w-sm gap-8 transition-all duration-500 order-1">
          {/* Burbuja de diálogo dinámica */}
          <div className="relative w-full max-w-md animate-fade-in-up transition-all duration-300">
            <div
              key={robiTip}
              className="rounded-3xl rounded-bl-sm glass-panel border border-(--border-accent)/50 p-6 text-center shadow-xl"
            >
              <p className="text-lg font-medium leading-snug m-0 text-(--text)">{robiTip}</p>
            </div>
            {/* Triángulo pointer */}
            <div
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-0 h-0"
              style={{
                borderLeft: "12px solid transparent",
                borderRight: "12px solid transparent",
                borderTop: "12px solid var(--bg-card)",
              }}
            />
          </div>

          {/* Robi SVG interactivo */}
          <div
            className="w-56 h-56 transition-all duration-500 ease-out animate-float-gentle"
            style={{
              filter: "drop-shadow(0 0 60px rgba(99,102,241,0.4))",
              animation: "float-gentle 4s ease-in-out infinite"
            }}
          >
            <RobiSvg mood={robiMood} />
          </div>
        </div>
      </main>
    </div>
  );
}
