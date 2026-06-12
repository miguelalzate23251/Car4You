"use client";

import React from "react";
import { Car, Leaf, Coins, MapPin } from "lucide-react";
import { useCountUp } from "@/components/useReveal";

function Stat({
  value, prefix = "", suffix = "", label, Icon, color,
}: {
  value: number; prefix?: string; suffix?: string; label: string; Icon: React.ElementType; color: string;
}) {
  const { value: current, ref } = useCountUp(value);
  return (
    <div ref={ref as React.RefObject<HTMLDivElement>}
      className="card-elegant text-center flex flex-col items-center gap-2 py-7">
      <span className="grid place-items-center h-12 w-12 rounded-2xl mb-1 text-white shadow-lg" style={{ background: color }}>
        <Icon className="h-6 w-6" />
      </span>
      <p className="count-up text-3xl sm:text-4xl font-bold text-(--text) leading-none"
        style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>
        {prefix}{current.toLocaleString("es-CO")}{suffix}
      </p>
      <p className="text-xs font-semibold text-(--text-muted) uppercase tracking-wider">{label}</p>
    </div>
  );
}

/** Banda de impacto en números (contadores animados al hacer scroll). */
export default function ImpactStats() {
  return (
    <section className="py-20 sm:py-28 px-4">
      <div className="container">
        <div className="text-center mb-8 reveal-on-scroll">
          <div className="label-chip mb-3 mx-auto w-fit">Nuestro impacto</div>
          <h2 className="m-0">Números que <span className="text-route">mueven a Colombia</span></h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Stat value={12450} suffix="+" label="Viajes compartidos" Icon={Car}    color="linear-gradient(135deg,#4F46E5,#6366F1)" />
          <Stat value={38}    suffix=" t" label="CO₂ evitado"        Icon={Leaf}   color="linear-gradient(135deg,#059669,#10B981)" />
          <Stat value={210}   prefix="$" suffix="M" label="Ahorrado por usuarios" Icon={Coins} color="linear-gradient(135deg,#D97706,#FBBF24)" />
          <Stat value={42}    suffix="" label="Ciudades"            Icon={MapPin} color="linear-gradient(135deg,#0891B2,#22D3EE)" />
        </div>
      </div>
    </section>
  );
}
