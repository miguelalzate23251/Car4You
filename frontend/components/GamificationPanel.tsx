"use client";

import { Trophy, Lock, Star, TrendingUp } from "lucide-react";
import type { Gamificacion } from "@/hooks/useGamificacion";
import { useCountUp } from "./useReveal";

/** Mascota que evoluciona según el nivel. */
function mascota(nivel: number): { emoji: string; titulo: string } {
  if (nivel >= 5) return { emoji: "🏆", titulo: "Leyenda del camino" };
  if (nivel >= 4) return { emoji: "🏎️", titulo: "Viajero experto" };
  if (nivel >= 3) return { emoji: "🚗", titulo: "Viajero frecuente" };
  if (nivel >= 2) return { emoji: "🚙", titulo: "En marcha" };
  return { emoji: "🐣", titulo: "Novato" };
}

function PuntosContador({ value }: { value: number }) {
  const { value: current, ref } = useCountUp(value, 1200);
  return (
    <span ref={ref as React.RefObject<HTMLSpanElement>} className="count-up">
      {current.toLocaleString("es-CO")}
    </span>
  );
}

export default function GamificationPanel({
  data,
  loading,
  compact = false,
}: {
  data: Gamificacion | null;
  loading?: boolean;
  compact?: boolean;
}) {
  if (loading && !data) {
    return (
      <div className="rounded-2xl border border-(--border) bg-(--bg-secondary) p-6">
        <div className="skeleton h-24 w-full rounded-xl" />
      </div>
    );
  }
  if (!data) return null;

  const m = mascota(data.nivel);

  return (
    <div className="rounded-2xl border border-(--border) bg-(--bg-secondary) overflow-hidden">
      {/* Cabecera: mascota + nivel + puntos */}
      <div className="relative p-6" style={{ background: "var(--gradient-route)" }}>
        <div className="absolute inset-0 opacity-20 map-bg" aria-hidden="true" />
        <div className="relative flex items-center gap-4 text-white">
          <div className="grid place-items-center h-16 w-16 rounded-2xl bg-white/15 backdrop-blur-sm text-4xl shrink-0">
            <span aria-hidden="true">{m.emoji}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/80 m-0">Nivel {data.nivel} · {m.titulo}</p>
            <p className="text-3xl font-bold leading-none m-0" style={{ fontFamily: "var(--font-display)" }}>
              <PuntosContador value={data.puntos} /> <span className="text-base font-semibold text-white/80">pts</span>
            </p>
          </div>
          <div className="hidden sm:flex flex-col items-center gap-0.5 text-white">
            <Star className="h-5 w-5 fill-current" />
            <span className="text-sm font-bold">{data.rating.toFixed(1)}</span>
          </div>
        </div>

        {/* Barra de progreso al siguiente nivel */}
        <div className="relative mt-4 text-white">
          <div className="flex items-center justify-between text-xs font-semibold text-white/85 mb-1.5">
            <span>Progreso a nivel {data.nivel + 1}</span>
            <span>{data.proximoNivel.faltan} pts restantes</span>
          </div>
          <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
            <div className="h-full rounded-full bg-white transition-[width] duration-700" style={{ width: `${data.proximoNivel.progreso}%` }} />
          </div>
        </div>
      </div>

      {/* Stats rápidas */}
      <div className="grid grid-cols-3 divide-x divide-(--border) border-b border-(--border)">
        <div className="p-4 text-center">
          <p className="text-xl font-bold text-(--text) m-0">{data.totalViajes}</p>
          <p className="text-[0.65rem] uppercase tracking-wider text-(--text-muted) m-0">Viajes</p>
        </div>
        <div className="p-4 text-center">
          <p className="text-xl font-bold text-(--text) m-0">{data.desbloqueados}/{data.totalLogros}</p>
          <p className="text-[0.65rem] uppercase tracking-wider text-(--text-muted) m-0">Logros</p>
        </div>
        <div className="p-4 text-center">
          <p className="text-xl font-bold text-(--accent-400) m-0">{data.nivel}</p>
          <p className="text-[0.65rem] uppercase tracking-wider text-(--text-muted) m-0">Nivel</p>
        </div>
      </div>

      {/* Logros */}
      {!compact && (
        <div className="p-6">
          <h3 className="flex items-center gap-2 text-sm font-bold text-(--text) mb-4">
            <Trophy className="h-4 w-4 text-(--accent-400)" /> Logros
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.logros.map((l) => (
              <div
                key={l.codigo}
                className={`flex items-start gap-3 rounded-xl border p-3 transition-all ${
                  l.desbloqueado
                    ? "border-(--border-accent) bg-(--accent-600)/8"
                    : "border-(--border) bg-(--bg-tertiary)/40 opacity-60"
                }`}
              >
                <div className={`grid place-items-center h-10 w-10 rounded-xl text-xl shrink-0 ${l.desbloqueado ? "" : "grayscale"}`}>
                  {l.desbloqueado ? <span aria-hidden="true">{l.icono}</span> : <Lock className="h-4 w-4 text-(--text-subtle)" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-(--text) m-0 truncate">{l.nombre}</p>
                    <span className={`text-xs font-bold shrink-0 ${l.desbloqueado ? "text-(--accent-400)" : "text-(--text-subtle)"}`}>+{l.puntos}</span>
                  </div>
                  <p className="text-xs text-(--text-muted) leading-snug m-0 mt-0.5">{l.descripcion}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {compact && (
        <div className="p-4 flex items-center gap-2 text-xs text-(--text-muted)">
          <TrendingUp className="h-3.5 w-3.5 text-(--accent-400)" />
          {data.desbloqueados} de {data.totalLogros} logros desbloqueados
        </div>
      )}
    </div>
  );
}
