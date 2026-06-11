"use client";

import React from "react";

interface EmptyStateProps {
  /** Icono grande (lucide) */
  icon?: React.ReactNode;
  /** Título del estado vacío */
  title: string;
  /** Descripción secundaria */
  description?: string;
  /** Acción opcional (botón / link) */
  action?: React.ReactNode;
  className?: string;
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`reveal flex flex-col items-center justify-center text-center px-6 py-14 ${className}`}
    >
      {icon && (
        <div
          className="grid place-items-center h-16 w-16 rounded-2xl mb-5 text-(--accent-400)"
          style={{ background: "rgba(99,102,241,0.10)", border: "1px solid var(--border-accent)" }}
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <h3
        className="font-(--font-display) text-lg font-semibold text-(--text) m-0"
        style={{ letterSpacing: "-0.02em" }}
      >
        {title}
      </h3>
      {description && (
        <p className="text-sm text-(--text-muted) mt-2 max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
