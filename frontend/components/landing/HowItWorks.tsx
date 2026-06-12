"use client";

import { useEffect, useRef, useState } from "react";
import { UserPlus, Search, Car } from "lucide-react";

const STEPS = [
  { icon: UserPlus, title: "Crea tu cuenta", desc: "Regístrate gratis en menos de un minuto como pasajero o conductor. Sin trámites." },
  { icon: Search,   title: "Encuentra o publica", desc: "Busca viajes por origen y destino, o publica el tuyo si conduces y eliges precio y cupos." },
  { icon: Car,      title: "Viaja y ahorra", desc: "Coordina por chat, comparte el camino, divide costos y califica tu experiencia." },
];

/** "Cómo funciona" con scroll-storytelling: el visual lateral resalta el paso activo. */
export default function HowItWorks() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.idx));
        });
      },
      { threshold: 0.6, rootMargin: "-20% 0px -20% 0px" }
    );
    refs.current.forEach((r) => r && obs.observe(r));
    return () => obs.disconnect();
  }, []);

  const ActiveIcon = STEPS[active].icon;

  return (
    <section id="como-funciona" className="py-20 sm:py-28 px-4 scroll-mt-24">
      <div className="container">
        <div className="text-center mb-10 reveal-on-scroll">
          <div className="label-chip mb-4 mx-auto w-fit">Cómo funciona</div>
          <h2 className="mb-3">Tu próximo viaje en <span className="text-route">3 pasos</span></h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Visual lateral sticky que cambia con el paso activo */}
          <div className="hidden lg:block lg:sticky lg:top-28 h-fit">
            <div className="map-bg gradient-border rounded-[2rem] p-10 flex flex-col items-center text-center gap-5 overflow-hidden">
              <div className="conic-ring grid place-items-center h-28 w-28 rounded-full bg-(--bg-card) border border-(--border)">
                <ActiveIcon key={active} className="h-12 w-12 text-(--accent-400) animate-scale-in" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-(--accent-400) mb-1">Paso {active + 1} de 3</p>
                <p key={active} className="text-2xl font-bold text-(--text) animate-fade-in" style={{ fontFamily: "var(--font-display)" }}>
                  {STEPS[active].title}
                </p>
              </div>
              {/* indicadores */}
              <div className="flex items-center gap-2">
                {STEPS.map((_, i) => (
                  <span key={i} className={`h-2 rounded-full transition-all duration-300 ${i === active ? "w-8 bg-(--accent-500)" : "w-2 bg-(--border-light)"}`} />
                ))}
              </div>
            </div>
          </div>

          {/* Pasos (al hacer scroll se resalta el activo) */}
          <div className="space-y-6">
            {STEPS.map((s, i) => (
              <div
                key={i}
                data-idx={i}
                ref={(el) => { refs.current[i] = el; }}
                className={`reveal-on-scroll rounded-2xl border p-6 sm:p-7 transition-all duration-300 ${
                  active === i
                    ? "border-(--accent-500)/50 bg-(--accent-600)/5 shadow-lg shadow-(--accent-600)/10"
                    : "border-(--border) bg-(--bg-secondary)/40 opacity-70"
                }`}
              >
                <div className="flex items-start gap-4">
                  <span className={`grid place-items-center h-12 w-12 rounded-xl shrink-0 text-white transition-transform duration-300 ${active === i ? "scale-110" : ""}`}
                    style={{ background: "var(--gradient-route)" }}>
                    <s.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-(--accent-400)">0{i + 1}</span>
                      <h3 className="text-xl font-bold text-(--text) m-0">{s.title}</h3>
                    </div>
                    <p className="text-sm text-(--text-secondary) leading-relaxed m-0">{s.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
