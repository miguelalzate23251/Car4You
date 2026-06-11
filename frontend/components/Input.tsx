"use client";
import React, { useId } from "react";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  /** Icono opcional a la izquierda */
  icon?: React.ReactNode;
};

export default function Input({ label, error, icon, className = "", id, ...props }: Props) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-(--text)">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span
            className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-subtle) pointer-events-none"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          className={`input-premium ${icon ? "!pl-10" : ""} ${
            error ? "!border-(--danger) focus:!shadow-[0_0_0_3px_rgba(239,68,68,0.18)]" : ""
          } ${className}`}
          {...props}
        />
      </div>
      {error && (
        <span className="text-xs text-(--danger) flex items-center gap-1">{error}</span>
      )}
    </div>
  );
}
