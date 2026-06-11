"use client";

import React from "react";

interface PremiumButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "danger" | "success" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  fullWidth?: boolean;
  className?: string;
}

const variantConfig = {
  primary: {
    gradient: "linear-gradient(135deg, var(--accent-600) 0%, var(--accent-500) 100%)",
    shadowColor: "rgba(79,70,229,0.40)",
    hoverShadow: "rgba(79,70,229,0.58)",
  },
  secondary: {
    gradient: "linear-gradient(135deg, var(--violet-600) 0%, var(--violet-500) 100%)",
    shadowColor: "rgba(147,51,234,0.40)",
    hoverShadow: "rgba(147,51,234,0.58)",
  },
  danger: {
    gradient: "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)",
    shadowColor: "rgba(239,68,68,0.40)",
    hoverShadow: "rgba(239,68,68,0.58)",
  },
  success: {
    gradient: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
    shadowColor: "rgba(16,185,129,0.40)",
    hoverShadow: "rgba(16,185,129,0.58)",
  },
  ghost: {
    gradient: "transparent",
    shadowColor: "transparent",
    hoverShadow: "transparent",
  },
} as const;

const sizeConfig = {
  sm: "px-4 py-2 text-sm gap-2 rounded-lg",
  md: "px-5 py-2.5 text-[0.9375rem] gap-2 rounded-xl",
  lg: "px-6 py-3.5 text-base gap-2.5 rounded-xl",
} as const;

export default function PremiumButton({
  children,
  variant = "primary",
  size = "lg",
  loading = false,
  icon,
  iconPosition = "left",
  fullWidth = true,
  className = "",
  disabled,
  ...props
}: PremiumButtonProps) {
  const cfg = variantConfig[variant] ?? variantConfig.primary;
  const isGhost = variant === "ghost";

  return (
    <button
      disabled={loading || disabled}
      className={`
        group relative inline-flex items-center justify-center
        ${fullWidth ? "w-full" : ""}
        ${sizeConfig[size]}
        font-bold tracking-[-0.01em]
        ${isGhost ? "text-(--text) border border-(--border-light) hover:border-(--border-accent) hover:text-(--accent-400) hover:bg-(--bg-tertiary)" : "text-white"}
        transition-[transform,box-shadow,background,border-color,color] duration-300 ease-out
        hover:-translate-y-[2px] active:scale-[0.98] active:translate-y-0
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent-500) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg)
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:active:scale-100
        ${className}
      `}
      style={
        isGhost
          ? undefined
          : {
              background: cfg.gradient,
              boxShadow: `0 4px 16px ${cfg.shadowColor}`,
            }
      }
      onMouseEnter={(e) => {
        if (!disabled && !loading && !isGhost) {
          (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 10px 30px ${cfg.hoverShadow}`;
        }
      }}
      onMouseLeave={(e) => {
        if (!isGhost) {
          (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 4px 16px ${cfg.shadowColor}`;
        }
      }}
      {...props}
    >
      {/* Spinner */}
      {loading && (
        <span
          className="h-[1.15em] w-[1.15em] rounded-full border-2 border-current border-t-transparent flex-shrink-0 opacity-90"
          style={{ animation: "spin 0.8s linear infinite" }}
          aria-hidden="true"
        />
      )}

      {/* Icon left */}
      {icon && !loading && iconPosition === "left" && (
        <span className="flex-shrink-0 transition-transform duration-300 group-hover:-translate-x-px" aria-hidden="true">
          {icon}
        </span>
      )}

      <span>{children}</span>

      {/* Icon right */}
      {icon && !loading && iconPosition === "right" && (
        <span className="flex-shrink-0 transition-transform duration-300 group-hover:translate-x-px" aria-hidden="true">
          {icon}
        </span>
      )}
    </button>
  );
}
