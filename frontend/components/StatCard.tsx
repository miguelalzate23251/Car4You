"use client";

import React from "react";

interface StatCardProps {
  /** Etiqueta superior (eyebrow) */
  label: string;
  /** Valor principal (número o texto corto) */
  value: React.ReactNode;
  /** Icono (lucide) */
  icon?: React.ReactNode;
  /** Texto secundario debajo del valor (ej. tendencia) */
  hint?: string;
  /** Tono del icono/acento */
  tone?: "accent" | "violet" | "success" | "warning" | "danger" | "info";
  /** Mostrar skeleton de carga */
  loading?: boolean;
  /** Índice para escalonar la animación de entrada (0–5) */
  index?: number;
  className?: string;
}

const toneMap: Record<NonNullable<StatCardProps["tone"]>, { fg: string; bg: string }> = {
  accent: { fg: "var(--accent-400)", bg: "rgba(99,102,241,0.12)" },
  violet: { fg: "var(--violet-400)", bg: "rgba(168,85,247,0.12)" },
  success: { fg: "var(--success)", bg: "rgba(16,185,129,0.12)" },
  warning: { fg: "var(--warning)", bg: "rgba(245,158,11,0.12)" },
  danger: { fg: "var(--danger)", bg: "rgba(239,68,68,0.12)" },
  info: { fg: "var(--info)", bg: "rgba(6,182,212,0.12)" },
};

export default function StatCard({
  label,
  value,
  icon,
  hint,
  tone = "accent",
  loading = false,
  index = 0,
  className = "",
}: StatCardProps) {
  const t = toneMap[tone];
  const revealClass = `reveal reveal-${Math.min(index + 1, 6)}`;

  return (
    <div
      className={`group card-interactive ${revealClass} relative overflow-hidden p-5 sm:p-6 flex flex-col gap-4 ${className}`}
    >
      {/* Barra de acento superior (crece al hover) */}
      <span
        className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
        style={{ background: `linear-gradient(90deg, ${t.fg}, transparent)` }}
        aria-hidden="true"
      />
      <div className="flex items-center justify-between">
        <span className="section-eyebrow !text-[0.68rem] !tracking-[0.14em]">{label}</span>
        {icon && (
          <span
            className="grid place-items-center h-9 w-9 rounded-xl flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3"
            style={{ color: t.fg, background: t.bg }}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
      </div>

      {loading ? (
        <div className="skeleton h-8 w-24" />
      ) : (
        <div
          className="stat-number font-(--font-display) text-3xl sm:text-[2rem] font-bold leading-none text-(--text)"
          style={{ letterSpacing: "-0.03em" }}
        >
          {value}
        </div>
      )}

      {hint && !loading && (
        <p className="text-xs text-(--text-muted) leading-snug m-0">{hint}</p>
      )}
    </div>
  );
}
