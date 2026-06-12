"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
  Moon, Sun, Car, Shield, ShieldCheck, Coins, Users, Leaf,
  CreditCard, ArrowRight, ChevronRight, ChevronDown, MapPin, Search, CheckCircle2, Menu, X,
} from "lucide-react";
import RouteMap from "../components/RouteMap";
import RouteSearchDemo from "../components/landing/RouteSearchDemo";
import LiveActivity from "../components/landing/LiveActivity";
import HowItWorks from "../components/landing/HowItWorks";
import RobiIntro from "../components/landing/RobiIntro";
import ImpactStats from "../components/landing/ImpactStats";
import Testimonials from "../components/landing/Testimonials";
import { useCountUp, useReveal } from "../components/useReveal";

/* ── stat con contador animado ── */
function CountStat({ value, suffix, prefix, label }: { value: number; suffix?: string; prefix?: string; label: string }) {
  const { value: current, ref } = useCountUp(value);
  return (
    <div className="text-center px-6 py-3" ref={ref as React.RefObject<HTMLDivElement>}>
      <p className="count-up text-2xl sm:text-3xl font-bold text-route leading-none" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>
        {prefix}{current.toLocaleString("es-CO")}{suffix}
      </p>
      <p className="text-[0.68rem] font-semibold text-(--text-muted) mt-1.5 tracking-[0.14em] uppercase">{label}</p>
    </div>
  );
}

export default function Home() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const revealRef = useReveal<HTMLDivElement>([mounted]);
  const heroVisualRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    const htmlEl = document.documentElement;
    setIsDarkMode(!htmlEl.classList.contains("light"));
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleTheme = () => {
    const htmlEl = document.documentElement;
    if (isDarkMode) {
      htmlEl.classList.add("light");
      localStorage.setItem("theme", "light");
      setIsDarkMode(false);
    } else {
      htmlEl.classList.remove("light");
      localStorage.setItem("theme", "dark");
      setIsDarkMode(true);
    }
  };

  // Parallax sutil del visual del hero siguiendo el mouse (desactivado con reduce-motion)
  const onHeroMove = (e: React.MouseEvent) => {
    const el = heroVisualRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dx = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
    const dy = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
    el.style.transform = `translate3d(${dx * -16}px, ${dy * -16}px, 0)`;
  };
  const onHeroLeave = () => { if (heroVisualRef.current) heroVisualRef.current.style.transform = ""; };

  if (!mounted) return null;

  const cities = ["Medellín", "Bogotá", "Cali", "Cartagena", "Barranquilla", "Bucaramanga", "Pereira", "Santa Marta", "Manizales", "Cúcuta"];

  return (
    <div className="min-h-screen w-full text-(--text) relative overflow-x-hidden" ref={revealRef}>

      {/* Fondo ambiente */}
      <div className="fixed inset-0 -z-20 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full animate-mesh-move"
          style={{ background: "radial-gradient(circle, rgba(34,211,238,0.06) 0%, transparent 70%)" }} />
        <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] rounded-full animate-mesh-move"
          style={{ background: "radial-gradient(circle, rgba(168,85,247,0.05) 0%, transparent 70%)", animationDelay: "5s" }} />
        <div className="absolute bottom-0 right-1/3 w-[400px] h-[400px] rounded-full animate-mesh-move"
          style={{ background: "radial-gradient(circle, rgba(99,102,241,0.05) 0%, transparent 70%)", animationDelay: "10s" }} />
      </div>

      {/* ══ NAV ══ */}
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-(--bg)/90 backdrop-blur-2xl shadow-md border-b border-(--border)" : "bg-transparent"}`}>
        <div className="container flex items-center justify-between py-4">
          <Link href="/" className="flex items-center gap-3 group" aria-label="Car4You inicio">
            <div className="h-9 w-9 rounded-xl flex items-center justify-center shadow-lg shadow-(--accent-600)/30 group-hover:scale-110 transition-transform duration-300" style={{ background: "var(--gradient-route)" }}>
              <Car className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold text-route" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>Car4You</span>
          </Link>

          <div className="hidden md:flex items-center gap-7 text-sm font-semibold text-(--text-secondary)">
            <Link href="/pasajeros" className="hover:text-(--accent-400) transition-colors">Para pasajeros</Link>
            <Link href="/conductores" className="hover:text-(--accent-400) transition-colors">Para conductores</Link>
            <a href="#como-funciona" className="hover:text-(--accent-400) transition-colors">Cómo funciona</a>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-(--bg-secondary) border border-(--border) text-(--text-muted) hover:text-(--accent-500) hover:border-(--border-accent) transition-all duration-300 hover:scale-105 active:scale-95"
              aria-label={isDarkMode ? "Activar modo claro" : "Activar modo oscuro"}>
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link href="/login" className="hidden sm:inline-flex btn-base btn-secondary text-sm px-4 py-2">Iniciar Sesión</Link>
            <Link href="/registro" className="hidden sm:inline-flex btn-base btn-route text-sm px-4 py-2">Registrarse</Link>

            {/* Hamburger menu (móvil) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2.5 rounded-xl bg-(--bg-secondary) border border-(--border) text-(--text-muted) hover:text-(--accent-500) transition-all"
              aria-label="Abrir menú"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Menú móvil desplegable */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-(--bg)/95 backdrop-blur-xl border-b border-(--border) shadow-xl animate-fade-in z-40">
            <div className="container py-4 space-y-3">
              <Link
                href="/pasajeros"
                className="block px-4 py-3 rounded-lg hover:bg-(--bg-secondary) transition-colors text-sm font-semibold text-(--text-secondary) hover:text-(--accent-400)"
                onClick={() => setMobileMenuOpen(false)}
              >
                🚗 Para pasajeros
              </Link>
              <Link
                href="/conductores"
                className="block px-4 py-3 rounded-lg hover:bg-(--bg-secondary) transition-colors text-sm font-semibold text-(--text-secondary) hover:text-(--accent-400)"
                onClick={() => setMobileMenuOpen(false)}
              >
                🚘 Para conductores
              </Link>
              <a
                href="#como-funciona"
                className="block px-4 py-3 rounded-lg hover:bg-(--bg-secondary) transition-colors text-sm font-semibold text-(--text-secondary) hover:text-(--accent-400)"
                onClick={() => setMobileMenuOpen(false)}
              >
                ⚙️ Cómo funciona
              </a>
              <a
                href="#beneficios"
                className="block px-4 py-3 rounded-lg hover:bg-(--bg-secondary) transition-colors text-sm font-semibold text-(--text-secondary) hover:text-(--accent-400)"
                onClick={() => setMobileMenuOpen(false)}
              >
                ✨ Beneficios
              </a>
              <a
                href="#opiniones"
                className="block px-4 py-3 rounded-lg hover:bg-(--bg-secondary) transition-colors text-sm font-semibold text-(--text-secondary) hover:text-(--accent-400)"
                onClick={() => setMobileMenuOpen(false)}
              >
                💬 Opiniones
              </a>
              <div className="divider my-2" />
              <Link
                href="/login"
                className="block px-4 py-3 rounded-lg hover:bg-(--bg-secondary) transition-colors text-sm font-semibold text-(--text-secondary)"
                onClick={() => setMobileMenuOpen(false)}
              >
                Iniciar Sesión
              </Link>
              <Link
                href="/registro"
                className="block px-4 py-3 rounded-lg bg-route/20 border border-route/30 text-route hover:bg-route/30 transition-colors text-sm font-semibold"
                onClick={() => setMobileMenuOpen(false)}
              >
                Registrarse
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* ══ HERO ══ */}
      <section className="map-bg relative overflow-hidden" onMouseMove={onHeroMove} onMouseLeave={onHeroLeave}>
        <div className="container grid lg:grid-cols-2 gap-10 items-center min-h-[86vh] py-12 lg:py-16">
          {/* Texto */}
          <div className="text-center lg:text-left">
            <div className="live-chip mb-5 animate-fade-in">
              <span className="live-dot" /> Medellín y todo Colombia · Disponible ahora
            </div>
            <h1 className="animate-fade-in mb-5" style={{ animationDelay: "0.08s" }}>
              Comparte el camino,{" "}
              <span className="text-route">ahorra en cada viaje</span>
            </h1>
            <p className="text-lg text-(--text-secondary) max-w-xl mx-auto lg:mx-0 mb-7 animate-fade-in leading-relaxed" style={{ animationDelay: "0.16s" }}>
              Car4You conecta conductores y pasajeros de forma segura, económica y sostenible. La movilidad del futuro, disponible hoy.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start animate-fade-in" style={{ animationDelay: "0.24s" }}>
              <Link href="/registro" className="btn-base btn-route px-8 py-3.5">
                Comenzar gratis <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#como-funciona" className="btn-base btn-secondary px-8 py-3.5">Ver cómo funciona</a>
            </div>

            {/* Stats */}
            <div className="mt-8 animate-fade-in" style={{ animationDelay: "0.32s" }}>
              <div className="glass-panel flex divide-x divide-(--border) rounded-2xl overflow-hidden w-full sm:w-fit mx-auto lg:mx-0">
                <CountStat value={12000} suffix="+" label="Usuarios activos" />
                <CountStat value={98} suffix="%" label="Satisfacción" />
                <CountStat value={0} prefix="$" label="Comisión" />
              </div>
            </div>
          </div>

          {/* Visual: buscador "vivo" + mapa, con parallax */}
          <div ref={heroVisualRef} className="animate-scale-in max-w-[440px] mx-auto w-full transition-transform duration-300 ease-out" style={{ animationDelay: "0.2s" }}>
            <div className="mb-4"><RouteSearchDemo /></div>
            <RouteMap />
          </div>
        </div>

        {/* Indicador de scroll */}
        <a href="#como-funciona" aria-label="Descubre más"
          className="hidden lg:flex absolute left-1/2 -translate-x-1/2 bottom-5 flex-col items-center gap-1 text-(--text-muted) hover:text-(--accent-400) transition-colors">
          <span className="text-[0.7rem] font-semibold uppercase tracking-widest">Descubre más</span>
          <ChevronDown className="h-5 w-5 animate-bounce" />
        </a>
      </section>

      {/* ══ ACTIVIDAD EN VIVO ══ */}
      <LiveActivity />

      {/* ══ ELIGE TU ROL ══ */}
      <section className="px-4 py-20 sm:py-28">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-5">
            {/* Pasajero */}
            <Link href="/pasajeros"
              className="group relative overflow-hidden rounded-[1.75rem] border border-(--border) p-7 sm:p-8 reveal-on-scroll hover:-translate-y-1.5 transition-all duration-300 hover:border-(--border-accent)">
              <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: "radial-gradient(circle, rgba(34,211,238,0.25), transparent 70%)" }} aria-hidden="true" />
              <div className="absolute inset-0 -z-10 opacity-30" style={{ background: "var(--gradient-route-soft)" }} aria-hidden="true" />
              <div className="relative flex items-start justify-between gap-4 mb-5">
                <span className="grid place-items-center h-14 w-14 rounded-2xl text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                  style={{ background: "linear-gradient(135deg,#0891B2,#22D3EE)" }}>
                  <Search className="w-6 h-6" />
                </span>
                <span className="live-chip"><span className="live-dot" /> Pasajero</span>
              </div>
              <h3 className="relative text-2xl font-bold mb-2">Solicita un viaje</h3>
              <p className="relative text-(--text-secondary) text-sm leading-relaxed mb-5 max-w-sm">
                Encuentra conductores que van a tu destino, reserva tu asiento y viaja cómodo pagando mucho menos.
              </p>
              <ul className="relative space-y-2 mb-6">
                {["Hasta 60% más barato que un taxi", "Reserva en segundos", "Conductores verificados"].map((t) => (
                  <li key={t} className="flex items-center gap-2 text-sm text-(--text-secondary)">
                    <CheckCircle2 className="w-4 h-4 text-(--mob-cyan) shrink-0" /> {t}
                  </li>
                ))}
              </ul>
              <span className="relative inline-flex items-center gap-2 font-bold text-(--mob-cyan)">
                Buscar mi viaje <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </span>
            </Link>

            {/* Conductor */}
            <Link href="/conductores"
              className="group relative overflow-hidden rounded-[1.75rem] border border-(--border) p-7 sm:p-8 reveal-on-scroll hover:-translate-y-1.5 transition-all duration-300 hover:border-(--border-accent)">
              <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: "radial-gradient(circle, rgba(168,85,247,0.25), transparent 70%)" }} aria-hidden="true" />
              <div className="absolute inset-0 -z-10 opacity-30" style={{ background: "var(--gradient-route-soft)" }} aria-hidden="true" />
              <div className="relative flex items-start justify-between gap-4 mb-5">
                <span className="grid place-items-center h-14 w-14 rounded-2xl text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3"
                  style={{ background: "linear-gradient(135deg,#7C3AED,#A855F7)" }}>
                  <Car className="w-6 h-6" />
                </span>
                <span className="label-chip">Conductor</span>
              </div>
              <h3 className="relative text-2xl font-bold mb-2">Conviértete en conductor</h3>
              <p className="relative text-(--text-secondary) text-sm leading-relaxed mb-5 max-w-sm">
                Aprovecha los asientos vacíos de tu carro, comparte gastos de gasolina y genera ingresos extra en tus rutas.
              </p>
              <ul className="relative space-y-2 mb-6">
                {["Genera ingresos en tus trayectos", "Tú eliges horario y precio", "Recibe pagos seguros"].map((t) => (
                  <li key={t} className="flex items-center gap-2 text-sm text-(--text-secondary)">
                    <CheckCircle2 className="w-4 h-4 text-(--violet-400) shrink-0" /> {t}
                  </li>
                ))}
              </ul>
              <span className="relative inline-flex items-center gap-2 font-bold text-(--violet-400)">
                Empezar a conducir <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ══ MARQUEE de ciudades ══ */}
      <section className="py-6 border-y border-(--border) bg-(--bg-secondary)/40 overflow-hidden">
        <div className="marquee-wrap overflow-hidden">
          <div className="marquee">
            {[...cities, ...cities].map((city, i) => (
              <span key={i} className="inline-flex items-center gap-2 text-sm font-semibold text-(--text-muted) whitespace-nowrap">
                <MapPin className="w-4 h-4 text-(--mob-cyan)" /> {city}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CÓMO FUNCIONA (scroll-storytelling) ══ */}
      <HowItWorks />

      {/* ══ ROBI ══ */}
      <RobiIntro />

      {/* ══ POR QUÉ (bento) ══ */}
      <section id="beneficios" className="py-20 sm:py-28 px-4 scroll-mt-24">
        <div className="container">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-28 reveal-on-scroll">
              <div className="label-chip mb-4">Por qué Car4You</div>
              <h2 className="mb-4">Todo lo que necesitas para <span className="text-route">viajar mejor</span></h2>
              <p className="text-(--text-secondary) leading-relaxed mb-6">
                Una plataforma completa, segura y económica. Diseñada desde cero para que cada viaje sea más conveniente.
              </p>
              <div className="flex flex-col gap-3">
                {[
                  { icon: ShieldCheck, text: "Verificación de identidad en cada cuenta" },
                  { icon: MapPin, text: "Cobertura en las principales ciudades" },
                  { icon: CheckCircle2, text: "Calificaciones reales tras cada viaje" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm text-(--text-secondary)">
                    <span className="grid place-items-center h-8 w-8 rounded-lg bg-(--bg-card) border border-(--border) text-(--mob-cyan) shrink-0">
                      <item.icon className="w-4 h-4" />
                    </span>
                    {item.text}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4 auto-rows-fr">
              <div className="group gradient-border tilt-card reveal-on-scroll sm:col-span-2 p-7 flex flex-col sm:flex-row gap-6 items-start overflow-hidden relative">
                <div className="absolute inset-0 -z-10 opacity-40" style={{ background: "var(--gradient-route-soft)" }} />
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3" style={{ background: "linear-gradient(135deg,#4F46E5,#6366F1)" }}>
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2 group-hover:text-(--accent-400) transition-colors">Viajes 100% seguros</h3>
                  <p className="text-(--text-secondary) text-sm leading-relaxed">
                    Usuarios verificados, seguimiento del trayecto y calificaciones confiables. Viaja con la tranquilidad de saber con quién compartes el camino.
                  </p>
                </div>
              </div>

              {[
                { icon: Coins, color: "linear-gradient(135deg,#0891B2,#22D3EE)", title: "Ahorro real", desc: "Reduce hasta un 60% tus gastos compartiendo costos." },
                { icon: Users, color: "linear-gradient(135deg,#7C3AED,#A855F7)", title: "Comunidad activa", desc: "Miles de viajeros responsables y bien calificados." },
                { icon: Leaf, color: "linear-gradient(135deg,#059669,#10B981)", title: "Sostenible", desc: "Menos autos en vía, menos huella de carbono." },
                { icon: CreditCard, color: "linear-gradient(135deg,#D97706,#FBBF24)", title: "Pagos flexibles", desc: "Tarjeta, efectivo o wallet digital, como prefieras." },
              ].map((f, i) => (
                <div key={i} className="group card-elegant tilt-card cursor-default reveal-on-scroll" style={{ transitionDelay: `${i * 0.06}s` }}>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110" style={{ background: f.color }}>
                    <f.icon className="w-5 h-5 text-white" />
                  </div>
                  <h4 className="font-bold mb-1.5 group-hover:text-(--accent-400) transition-colors">{f.title}</h4>
                  <p className="text-sm text-(--text-secondary) leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ IMPACTO EN NÚMEROS ══ */}
      <ImpactStats />

      {/* ══ TESTIMONIOS ══ */}
      <Testimonials />

      {/* ══ CTA FINAL ══ */}
      <section className="py-20 sm:py-28 px-4">
        <div className="container">
          <div className="relative rounded-[2rem] overflow-hidden border border-(--border-accent) px-6 py-14 md:p-16 text-center map-bg reveal-on-scroll">
            <div className="absolute inset-0 -z-10" aria-hidden="true" style={{ background: "var(--gradient-route-soft)" }} />
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-(--mob-cyan)/60 to-transparent" />
            <div className="label-chip mb-5 mx-auto w-fit">Comienza ahora</div>
            <h2 className="mb-3">¿Listo para tu próximo <span className="text-route">viaje?</span></h2>
            <p className="text-(--text-secondary) text-lg max-w-lg mx-auto mb-8 leading-relaxed">
              Regístrate gratis y empieza a ahorrar, o genera ingresos como conductor.
            </p>

            <div className="max-w-lg mx-auto mb-8 overflow-hidden rounded-2xl border border-(--border-accent)/60 bg-(--bg-card)/80 backdrop-blur-sm text-left">
              <div className="grid grid-cols-3 text-xs font-bold uppercase tracking-wider border-b border-(--border)">
                <div className="px-4 py-3 text-(--text-muted)">Aspecto</div>
                <div className="px-4 py-3 text-center text-(--text-muted)">🚕 Taxi / carro propio</div>
                <div className="px-4 py-3 text-center text-route">🚗 Car4You</div>
              </div>
              {[
                ["Costo diario", "$25.000+", "~$5.000"],
                ["Estrés del tráfico", "Solo tú", "Lo compartes"],
                ["Huella de carbono", "Alta", "−75%"],
                ["Comisión plataforma", "20–30%", "$0"],
              ].map(([asp, taxi, c4y], i) => (
                <div key={i} className={`grid grid-cols-3 text-sm ${i < 3 ? "border-b border-(--border)/60" : ""}`}>
                  <div className="px-4 py-3 text-(--text-secondary) font-medium">{asp}</div>
                  <div className="px-4 py-3 text-center text-(--text-muted)">{taxi}</div>
                  <div className="px-4 py-3 text-center font-semibold text-route">{c4y}</div>
                </div>
              ))}
            </div>

            <Link href="/registro" className="btn-base btn-route px-9 py-4 text-base mx-auto w-fit">
              Crear cuenta gratis <ChevronRight className="w-4 h-4" />
            </Link>
            <p className="text-sm text-(--text-muted) mt-5">
              ¿Ya tienes cuenta?{" "}
              <Link href="/login" className="font-semibold text-(--accent-400) hover:underline underline-offset-4">Inicia sesión</Link>
            </p>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer className="footer-surface mt-10">
        <div className="container py-14">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="h-9 w-9 rounded-xl flex items-center justify-center shadow-md" style={{ background: "var(--gradient-route)" }}>
                  <Car className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-bold text-route" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>Car4You</span>
              </div>
              <p className="text-sm text-(--text-muted) leading-relaxed max-w-[200px]">La plataforma más moderna y segura para viajes compartidos.</p>
            </div>

            {[
              { heading: "Producto", links: [{ label: "Cómo funciona", href: "#como-funciona" }, { label: "Beneficios", href: "#beneficios" }, { label: "Opiniones", href: "#opiniones" }] },
              { heading: "Empresa", links: [{ label: "Registrarse", href: "/registro" }, { label: "Iniciar sesión", href: "/login" }] },
              { heading: "Legal", links: [{ label: "Privacidad", href: "/" }, { label: "Términos", href: "/" }] },
            ].map((col) => (
              <div key={col.heading}>
                <h4 className="text-sm font-bold text-(--text) mb-4 tracking-wide">{col.heading}</h4>
                <ul className="space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-sm text-(--text-muted) hover:text-(--accent-400) transition-colors duration-200">{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-8 border-t border-(--border) flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-(--text-subtle)">© 2026 Car4You. Todos los derechos reservados.</p>
            <div className="flex items-center gap-2 text-xs text-(--text-subtle)">
              <CheckCircle2 className="w-3.5 h-3.5 text-(--mob-cyan)" /> Hecho con cuidado para tu movilidad
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
