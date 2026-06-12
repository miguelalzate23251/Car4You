"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { Plus, Zap, DollarSign, Clock, Smartphone, Award, Leaf, ArrowRight, ChevronRight, CheckCircle2 } from "lucide-react";
import PublicHeader from "@/components/landing/PublicHeader";
import PublicFooter from "@/components/landing/PublicFooter";
import RouteMap from "@/components/RouteMap";
import { useCountUp, useReveal } from "@/components/useReveal";

function CountStat({ value, suffix, prefix, label }: { value: number; suffix?: string; prefix?: string; label: string }) {
  const { value: current, ref } = useCountUp(value);
  return (
    <div className="text-center px-4 py-3" ref={ref as React.RefObject<HTMLDivElement>}>
      <p className="count-up text-2xl sm:text-3xl font-bold text-route leading-none" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>
        {prefix}{current.toLocaleString("es-CO")}{suffix}
      </p>
      <p className="text-[0.68rem] font-semibold text-(--text-muted) mt-1.5 tracking-[0.14em] uppercase">{label}</p>
    </div>
  );
}

export default function ConductoresPage() {
  const [mounted, setMounted] = useState(false);
  const revealRef = useReveal<HTMLDivElement>([mounted]);
  const heroVisualRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const onHeroMove = (e: React.MouseEvent) => {
    const el = heroVisualRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dx = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
    const dy = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
    el.style.transform = `translate3d(${dx * -16}px, ${dy * -16}px, 0)`;
  };
  const onHeroLeave = () => { if (heroVisualRef.current) heroVisualRef.current.style.transform = ""; };

  if (!mounted) return null;

  return (
    <div className="min-h-screen w-full text-(--text) relative overflow-x-hidden" ref={revealRef}>
      <div className="fixed inset-0 -z-20 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full animate-mesh-move"
          style={{ background: "radial-gradient(circle, rgba(34,211,238,0.06) 0%, transparent 70%)" }} />
        <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] rounded-full animate-mesh-move"
          style={{ background: "radial-gradient(circle, rgba(168,85,247,0.05) 0%, transparent 70%)", animationDelay: "5s" }} />
      </div>

      <PublicHeader showBack />

      {/* ══ HERO ══ */}
      <section className="map-bg relative overflow-hidden" onMouseMove={onHeroMove} onMouseLeave={onHeroLeave}>
        <div className="container grid lg:grid-cols-2 gap-10 items-center min-h-[80vh] py-16 lg:py-24">
          <div className="text-center lg:text-left">
            <div className="live-chip mb-5 animate-fade-in">
              <span className="live-dot" /> Para conductores · Genera ingresos
            </div>
            <h1 className="animate-fade-in mb-5" style={{ animationDelay: "0.08s" }}>
              Monetiza tus viajes,{" "}
              <span className="text-route">cubre gasolina</span>
            </h1>
            <p className="text-lg text-(--text-secondary) max-w-xl mx-auto lg:mx-0 mb-7 animate-fade-in leading-relaxed" style={{ animationDelay: "0.16s" }}>
              Publica tus viajes, elige tus horarios y precios. Llena los asientos vacíos de tu carro y genera ingresos extra sin comisiones escondidas.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start animate-fade-in" style={{ animationDelay: "0.24s" }}>
              <Link href="/registro?role=conductor" className="btn-base btn-route px-8 py-3.5">
                Registrarme como conductor <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/login" className="btn-base btn-secondary px-8 py-3.5">¿Ya tienes cuenta?</Link>
            </div>

            <div className="mt-10 animate-fade-in" style={{ animationDelay: "0.32s" }}>
              <div className="glass-panel flex divide-x divide-(--border) rounded-2xl overflow-hidden w-full sm:w-fit mx-auto lg:mx-0">
                <CountStat value={3200} suffix="+" label="Conductores activos" />
                <CountStat value={0} prefix="$" label="Comisión" />
                <CountStat value={92} suffix="%" label="Drivers satisfechos" />
              </div>
            </div>
          </div>

          <div ref={heroVisualRef} className="animate-scale-in max-w-[440px] mx-auto w-full transition-transform duration-300 ease-out" style={{ animationDelay: "0.2s" }}>
            <RouteMap />
          </div>
        </div>
      </section>

      {/* ══ CÓMO EMPEZAR (3 PASOS) ══ */}
      <section className="py-20 sm:py-28 px-4">
        <div className="container">
          <div className="text-center mb-12 reveal-on-scroll">
            <div className="label-chip mb-4 mx-auto w-fit">Muy fácil</div>
            <h2 className="mb-3">Comienza a ganar en <span className="text-route">3 pasos</span></h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                icon: Plus,
                title: "1. Publica tu viaje",
                desc: "Ingresa tu ruta habitual, la hora y el precio. Elige cuántos asientos disponibles tienes.",
              },
              {
                icon: Smartphone,
                title: "2. Coordina con pasajeros",
                desc: "Los pasajeros ven tu viaje y reservan. Chatean contigo para confirmar detalles y punto de encuentro.",
              },
              {
                icon: DollarSign,
                title: "3. Recibe pagos",
                desc: "Después de cada viaje, los pasajeros pagan. Tú recibes todo directamente, sin comisiones.",
              },
            ].map((step, i) => (
              <div key={i} className="card-elegant reveal-on-scroll flex flex-col gap-4" style={{ transitionDelay: `${i * 0.08}s` }}>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-(--bg-secondary) border border-(--border-accent)">
                  <step.icon className="w-6 h-6 text-route" />
                </div>
                <h3 className="text-lg font-bold">{step.title}</h3>
                <p className="text-sm text-(--text-secondary) leading-relaxed flex-1">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ BENEFICIOS (BENTO) ══ */}
      <section className="py-20 sm:py-28 px-4">
        <div className="container">
          <div className="text-center mb-12 reveal-on-scroll">
            <div className="label-chip mb-4 mx-auto w-fit">Tu oportunidad</div>
            <h2 className="mb-3">Beneficios de ser <span className="text-route">conductor</span></h2>
          </div>

          <div className="grid lg:grid-cols-12 gap-4 max-w-5xl mx-auto">
            <div className="lg:col-span-6 group gradient-border tilt-card reveal-on-scroll p-7 flex flex-col gap-4 overflow-hidden relative">
              <div className="absolute inset-0 -z-10 opacity-40" style={{ background: "var(--gradient-route-soft)" }} />
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-(--bg-secondary) transition-transform duration-300 group-hover:scale-110" style={{ background: "linear-gradient(135deg,#7C3AED,#A855F7)" }}>
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Cero comisiones</h3>
                <p className="text-sm text-(--text-secondary) leading-relaxed">
                  A diferencia de otros, aquí no hay comisión. Todo lo que ganas es tuyo. Nosotros cobramos solo si aprecias el servicio.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 group card-elegant tilt-card reveal-on-scroll">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-(--bg-secondary) transition-transform duration-300 group-hover:scale-110" style={{ background: "linear-gradient(135deg,#0891B2,#22D3EE)" }}>
                <Clock className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-bold mb-2 mt-3">Tú eliges cuándo</h4>
              <p className="text-sm text-(--text-secondary) leading-relaxed">Publicar viajes es flexible. Haz tus rutas habituales y gana en el camino, sin compromisos fijos.</p>
            </div>

            <div className="lg:col-span-4 group card-elegant tilt-card reveal-on-scroll">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-(--bg-secondary) transition-transform duration-300 group-hover:scale-110" style={{ background: "linear-gradient(135deg,#4F46E5,#6366F1)" }}>
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-bold mb-2 mt-3">Ingresos extra</h4>
              <p className="text-sm text-(--text-secondary) leading-relaxed">Cubre la gasolina y gana dinero. Usuarios reportan $200–500k por mes.</p>
            </div>

            <div className="lg:col-span-4 group card-elegant tilt-card reveal-on-scroll">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-(--bg-secondary) transition-transform duration-300 group-hover:scale-110" style={{ background: "linear-gradient(135deg,#059669,#10B981)" }}>
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-bold mb-2 mt-3">Sostenible</h4>
              <p className="text-sm text-(--text-secondary) leading-relaxed">Menos autos circulando = menos CO₂. Aporta a una ciudad más limpia.</p>
            </div>

            <div className="lg:col-span-4 group card-elegant tilt-card reveal-on-scroll">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-(--bg-secondary) transition-transform duration-300 group-hover:scale-110" style={{ background: "linear-gradient(135deg,#D97706,#FBBF24)" }}>
                <Award className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-bold mb-2 mt-3">Crece tu reputación</h4>
              <p className="text-sm text-(--text-secondary) leading-relaxed">Buenas calificaciones te abren oportunidades, insignias y reconocimiento.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ══ CTA FINAL ══ */}
      <section className="py-20 sm:py-28 px-4">
        <div className="container">
          <div className="relative rounded-[2rem] overflow-hidden border border-(--border-accent) px-6 py-16 md:p-16 text-center map-bg reveal-on-scroll">
            <div className="absolute inset-0 -z-10" aria-hidden="true" style={{ background: "var(--gradient-route-soft)" }} />
            <div className="label-chip mb-5 mx-auto w-fit">Únete ya</div>
            <h2 className="mb-3">¿Listo para <span className="text-route">generar ingresos?</span></h2>
            <p className="text-(--text-secondary) text-lg max-w-lg mx-auto mb-8 leading-relaxed">
              Regístrate gratis como conductor y publica tu primer viaje hoy. Sin documentación complicada.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/registro?role=conductor" className="btn-base btn-route px-8 py-3.5">
                Registrarme como conductor <ChevronRight className="w-4 h-4" />
              </Link>
              <Link href="/pasajeros" className="btn-base btn-secondary px-8 py-3.5">
                ¿Prefieres viajar? <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <p className="text-sm text-(--text-muted) mt-6">
              ¿Ya tienes cuenta?{" "}
              <Link href="/login" className="font-semibold text-(--accent-400) hover:underline underline-offset-4">Inicia sesión aquí</Link>
            </p>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
