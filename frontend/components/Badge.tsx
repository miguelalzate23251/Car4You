import React from "react";

type Variant = "success" | "warning" | "danger" | "info" | "neutral" | "accent";

interface BadgeProps {
  children?: React.ReactNode;
  variant?: Variant;
  /** Punto indicador a la izquierda */
  dot?: boolean;
  /** Compatibilidad: mapea estados de reserva a variante + etiqueta */
  status?: "pendiente" | "aceptado" | "cancelado";
  className?: string;
}

const variantMap: Record<Variant, string> = {
  success: "text-(--success) bg-[rgba(16,185,129,0.12)] border-[rgba(16,185,129,0.30)]",
  warning: "text-(--warning) bg-[rgba(245,158,11,0.12)] border-[rgba(245,158,11,0.30)]",
  danger: "text-(--danger) bg-[rgba(239,68,68,0.12)] border-[rgba(239,68,68,0.30)]",
  info: "text-(--info) bg-[rgba(6,182,212,0.12)] border-[rgba(6,182,212,0.30)]",
  accent: "text-(--accent-400) bg-[rgba(99,102,241,0.12)] border-[rgba(99,102,241,0.30)]",
  neutral: "text-(--text-muted) bg-(--bg-tertiary) border-(--border-light)",
};

const statusToVariant: Record<string, { variant: Variant; label: string }> = {
  pendiente: { variant: "warning", label: "Pendiente" },
  aceptado: { variant: "success", label: "Aceptado" },
  cancelado: { variant: "danger", label: "Cancelado" },
};

export default function Badge({
  children,
  variant = "neutral",
  dot = false,
  status,
  className = "",
}: BadgeProps) {
  const resolved = status ? statusToVariant[status] : null;
  const v = resolved?.variant ?? variant;
  const content = children ?? resolved?.label ?? "";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${variantMap[v]} ${className}`}
    >
      {dot && (
        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" aria-hidden="true" />
      )}
      {content}
    </span>
  );
}
