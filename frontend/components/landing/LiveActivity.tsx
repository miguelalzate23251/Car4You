"use client";

import { Car, Coins, MapPin, Star, UserPlus, MessageCircle } from "lucide-react";

const ITEMS = [
  { icon: Car, text: "Carlos publicó Medellín → Bogotá", meta: "hace 2 min" },
  { icon: Coins, text: "Ana ahorró $18.000 esta semana", meta: "Envigado" },
  { icon: MapPin, text: "Nuevo viaje a Cartagena · 3 cupos", meta: "hace 5 min" },
  { icon: Star, text: "Andrés calificó 5★ a su conductor", meta: "El Poblado" },
  { icon: UserPlus, text: "Laura se unió como pasajera", meta: "hace 1 min" },
  { icon: MessageCircle, text: "Negociación cerrada: Itagüí → U. de A.", meta: "hace 8 min" },
];

/** Franja de "actividad en vivo" simulada — da sensación de plataforma activa. */
export default function LiveActivity() {
  const row = [...ITEMS, ...ITEMS]; // duplicado para el loop continuo del marquee
  return (
    <section className="py-6 border-y border-(--border) bg-(--bg-secondary)/40 overflow-hidden" aria-label="Actividad reciente">
      <div className="container mb-3 flex items-center justify-center">
        <span className="live-chip"><span className="live-dot" /> Actividad en vivo</span>
      </div>
      <div className="marquee-wrap overflow-hidden">
        <div className="marquee">
          {row.map((it, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-2.5 rounded-full border border-(--border) bg-(--bg-card) px-4 py-2 whitespace-nowrap shrink-0 shadow-sm"
            >
              <span className="grid place-items-center h-7 w-7 rounded-full bg-(--accent-600)/15 text-(--accent-400) shrink-0">
                <it.icon className="h-3.5 w-3.5" />
              </span>
              <span className="text-sm font-medium text-(--text)">{it.text}</span>
              <span className="text-xs text-(--text-subtle)">· {it.meta}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
