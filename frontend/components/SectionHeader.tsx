"use client";

import React from "react";

interface SectionHeaderProps {
  /** Etiqueta superior pequeña (eyebrow) */
  eyebrow?: string;
  /** Título principal (display) */
  title: React.ReactNode;
  /** Subtítulo / descripción opcional */
  subtitle?: React.ReactNode;
  /** Icono opcional a la izquierda del título */
  icon?: React.ReactNode;
  /** Acción a la derecha (botón, link, contador…) */
  action?: React.ReactNode;
  className?: string;
}

export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  icon,
  action,
  className = "",
}: SectionHeaderProps) {
  return (
    <div className={`flex items-start justify-between gap-4 flex-wrap ${className}`}>
      <div className="flex items-start gap-3 min-w-0">
        {icon && (
          <span
            className="grid place-items-center h-10 w-10 rounded-xl flex-shrink-0 mt-0.5 text-(--accent-400)"
            style={{ background: "rgba(99,102,241,0.12)" }}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        <div className="min-w-0">
          {eyebrow && <span className="section-eyebrow mb-1.5">{eyebrow}</span>}
          <h2
            className="font-(--font-display) text-xl sm:text-2xl font-bold text-(--text) leading-tight m-0"
            style={{ letterSpacing: "-0.03em" }}
          >
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-(--text-muted) mt-1.5 m-0 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}
