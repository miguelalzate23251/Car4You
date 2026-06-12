"use client";

import { Sparkles } from "lucide-react";
import RobiSvg from "@/components/RobiSvg";

/** Sección donde la mascota Robi saluda y le da personalidad a la marca. */
export default function RobiIntro() {
  return (
    <section className="py-20 sm:py-28 px-4">
      <div className="container">
        <div className="reveal-on-scroll gradient-border rounded-[2rem] p-8 sm:p-10 overflow-hidden relative">
          <div className="absolute inset-0 -z-10 opacity-40" style={{ background: "var(--gradient-route-soft)" }} aria-hidden="true" />
          <div className="flex flex-col sm:flex-row items-center gap-8">
            {/* Robi */}
            <div className="relative shrink-0">
              <div className="w-36 h-36 sm:w-44 sm:h-44 animate-float-gentle">
                <RobiSvg />
              </div>
              <div className="absolute -inset-4 -z-10 blur-3xl opacity-50"
                style={{ background: "radial-gradient(circle, rgba(34,211,238,0.25), transparent 70%)" }} aria-hidden="true" />
            </div>

            {/* Burbuja de diálogo */}
            <div className="relative flex-1 text-center sm:text-left">
              <div className="panda-bubble inline-block rounded-2xl rounded-bl-sm bg-(--bg-card) border border-(--border-accent) shadow-xl p-5 sm:p-6 max-w-xl">
                <span className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-wider text-(--accent-400) mb-2">
                  <Sparkles className="h-3.5 w-3.5" /> Tu copiloto
                </span>
                <p className="text-lg sm:text-xl font-semibold text-(--text) m-0 leading-snug" style={{ fontFamily: "var(--font-display)" }}>
                  ¡Hola! Soy <span className="text-route">Robi</span> 🤖
                </p>
                <p className="text-sm text-(--text-secondary) mt-2 m-0 leading-relaxed">
                  Te acompaño en cada viaje: te muestro las mejores rutas, te aviso cuando un conductor
                  responde y te ayudo a ahorrar. Regístrate y déjame ser tu copiloto.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
