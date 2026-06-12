"use client";

import { Star } from "lucide-react";

const TESTIMONIOS = [
  {
    nombre: "Valentina R.", rol: "Pasajera · Estudiante", estrellas: 5,
    texto: "Llego a la U por menos de la mitad de lo que pagaba en taxi, y siempre conozco gente buena. ¡No vuelvo atrás!",
    color: "linear-gradient(135deg,#0891B2,#22D3EE)",
  },
  {
    nombre: "Andrés M.", rol: "Conductor", estrellas: 5,
    texto: "Lleno los asientos vacíos de mi carro en mi ruta de siempre y cubro la gasolina. La app es facilísima.",
    color: "linear-gradient(135deg,#7C3AED,#A855F7)",
  },
  {
    nombre: "Daniela G.", rol: "Pasajera", estrellas: 5,
    texto: "El chat para coordinar y negociar el punto de encuentro es lo mejor. Todo claro antes de subirme.",
    color: "linear-gradient(135deg,#4F46E5,#6366F1)",
  },
];

/** Testimonios con estrellas — prueba social (datos estáticos). */
export default function Testimonials() {
  return (
    <section id="opiniones" className="py-20 sm:py-28 px-4 scroll-mt-24">
      <div className="container">
        <div className="text-center mb-10 reveal-on-scroll">
          <div className="label-chip mb-4 mx-auto w-fit">Opiniones reales</div>
          <h2 className="mb-3">Lo que dicen <span className="text-route">nuestros viajeros</span></h2>
          <p className="text-(--text-secondary) max-w-xl mx-auto">Miles de personas ya se mueven mejor con Car4You.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {TESTIMONIOS.map((t, i) => (
            <figure
              key={t.nombre}
              className="card-elegant tilt-card reveal-on-scroll flex flex-col gap-4 m-0"
              style={{ transitionDelay: `${i * 0.1}s` }}
            >
              <div className="flex items-center gap-1 text-(--warning)">
                {Array.from({ length: t.estrellas }).map((_, s) => (
                  <Star key={s} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="text-(--text-secondary) text-sm leading-relaxed m-0">“{t.texto}”</blockquote>
              <figcaption className="flex items-center gap-3 mt-auto pt-2">
                <span className="grid place-items-center h-10 w-10 rounded-full text-white font-bold shrink-0" style={{ background: t.color }}>
                  {t.nombre.charAt(0)}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-(--text) truncate">{t.nombre}</span>
                  <span className="block text-xs text-(--text-muted) truncate">{t.rol}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
