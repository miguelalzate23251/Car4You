"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Car } from "lucide-react";
import RobiSvg, { type RobiMood } from "@/components/RobiSvg";
import LoginFormEnhanced from "./form-enhanced";

const ROBI_TIPS = [
  "¿Primera vez? Regístrate como pasajero o conductor 🚗",
  "Tus datos están 100% seguros con nosotros 🔒",
  "Inicia sesión para ver tus viajes 🗺️",
  "¿Olvidaste tu contraseña? Te ayudaremos 💙",
];

export default function LoginPage() {
  const [robiMood, setRobiMood] = useState<RobiMood>("saludo");
  const [robiTip, setRobiTip] = useState("¡Hola! Inicia sesión para continuar tu viaje 🤖");
  const [focusedField, setFocusedField] = useState<"email" | "password" | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const timer = setTimeout(() => {
      if (!focusedField) {
        setRobiMood("feliz");
        setRobiTip(ROBI_TIPS[Math.floor(Math.random() * ROBI_TIPS.length)]);
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [focusedField, mounted]);

  const handleFieldFocus = (field: "email" | "password") => {
    setFocusedField(field);
    setRobiMood("idle");
    if (field === "email") {
      setRobiTip("Ingresa el email con el que te registraste 📧");
    } else {
      setRobiTip("Tu contraseña es segura conmigo 🔐");
    }
  };

  const handleFieldBlur = () => {
    setFocusedField(null);
    setRobiMood("feliz");
    setRobiTip("¿Todo bien? Sigue adelante 👉");
  };

  const handleSubmit = () => {
    setRobiMood("wink");
    setRobiTip("¡Dale! A continuación te espera tu panel 🚀");
  };

  if (!mounted) return null;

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

      {/* ══ NAVBAR ══ */}
      <nav className="relative z-20 border-b border-(--border) bg-(--bg)/40 backdrop-blur-sm">
        <div className="container flex items-center justify-between py-5">
          {/* Logo izquierda */}
          <Link href="/" className="flex items-center gap-3 group shrink-0" aria-label="Car4You inicio">
            <div className="h-10 w-10 rounded-xl flex items-center justify-center shadow-lg shadow-(--accent-600)/30 group-hover:scale-110 transition-transform" style={{ background: "var(--gradient-route)" }}>
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-route hidden sm:inline" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>Car4You</span>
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
        </div>
      </nav>

      {/* ══ CONTENIDO PRINCIPAL ══ */}
      <main className="relative flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 z-10">
        <div className="w-full max-w-7xl grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">

          {/* ── LADO IZQUIERDO: ROBI (con fondo panel) ── */}
          <div className="hidden lg:flex lg:flex-col lg:items-center lg:justify-between lg:p-10 lg:rounded-2xl lg:relative lg:overflow-hidden order-2 lg:order-1"
            style={{
              background: "radial-gradient(circle at 18% 12%, rgba(99,102,241,0.25), transparent 46%), radial-gradient(circle at 88% 85%, rgba(34,211,238,0.15), transparent 48%), linear-gradient(160deg, rgba(30, 27, 75, 0.4) 0%, rgba(19, 18, 41, 0.4) 45%, rgba(11, 16, 32, 0.4) 100%)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255,255,255,0.1)"
            }}>
            {/* Rejilla decorativa */}
            <div className="absolute inset-0 map-bg opacity-10" aria-hidden="true" />

            <div className="relative flex flex-col items-center justify-center gap-8">

            {/* Burbuja de Robi */}
            <div
              key={robiTip}
              className="relative max-w-sm w-full animate-fade-in"
            >
              <div className="rounded-2xl rounded-bl-sm glass-panel border border-(--border-accent)/50 p-6 sm:p-7 text-center shadow-xl">
                <p className="text-base sm:text-lg font-medium leading-relaxed m-0 text-(--text)">
                  {robiTip}
                </p>
              </div>
              {/* Triángulo pointer */}
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-0 h-0"
                style={{
                  borderLeft: "12px solid transparent",
                  borderRight: "12px solid transparent",
                  borderTop: "12px solid var(--bg-card)",
                }} />
            </div>

              {/* Robi SVG */}
              <div
                className={`w-56 h-56 sm:w-64 sm:h-64 animate-float-gentle transition-all duration-500 ${
                  focusedField ? 'scale-110' : 'scale-100'
                }`}
                style={{
                  filter: "drop-shadow(0 0 60px rgba(99,102,241,0.4))",
                }}
              >
                <RobiSvg mood={robiMood} />
              </div>
            </div>

            {/* Footer del panel */}
            <div className="relative text-center mt-8 space-y-2 border-t border-white/10 pt-6">
              <p className="text-sm font-semibold text-white/90">
                Tu acceso seguro
              </p>
              <p className="text-xs text-white/60">
                Verificado y encriptado
              </p>
            </div>
          </div>

          {/* LADO IZQUIERDO MÓVIL: ROBI (sin panel) */}
          <div className="flex lg:hidden flex-col items-center justify-center gap-8 order-2">
            {/* Burbuja de Robi MÓVIL */}
            <div
              key={robiTip}
              className="relative max-w-sm w-full animate-fade-in"
            >
              <div className="rounded-2xl rounded-bl-sm glass-panel border border-(--border-accent)/50 p-6 sm:p-7 text-center shadow-xl">
                <p className="text-base sm:text-lg font-medium leading-relaxed m-0 text-(--text)">
                  {robiTip}
                </p>
              </div>
              {/* Triángulo pointer */}
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-0 h-0"
                style={{
                  borderLeft: "12px solid transparent",
                  borderRight: "12px solid transparent",
                  borderTop: "12px solid var(--bg-card)",
                }} />
            </div>

            {/* Robi SVG MÓVIL */}
            <div
              className={`w-56 h-56 sm:w-64 sm:h-64 animate-float-gentle transition-all duration-500`}
              style={{
                filter: "drop-shadow(0 0 60px rgba(99,102,241,0.4))",
              }}
            >
              <RobiSvg mood={robiMood} />
            </div>
          </div>

          {/* ── LADO DERECHO: FORMULARIO ── */}
          <div className="w-full max-w-md mx-auto order-1 lg:order-2">
            <Suspense fallback={<div className="text-(--text-secondary) text-center">Cargando...</div>}>
              <LoginFormEnhanced
                onFieldFocus={handleFieldFocus}
                onFieldBlur={handleFieldBlur}
                onSubmit={handleSubmit}
              />
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
}
