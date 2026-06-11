"use client";

import React from "react";

interface SkeletonProps {
  className?: string;
  /** Forma redondeada completa (avatares, chips) */
  rounded?: boolean;
  style?: React.CSSProperties;
}

/** Bloque de carga con barrido shimmer (usa la clase .skeleton de globals.css). */
export default function Skeleton({ className = "", rounded = false, style }: SkeletonProps) {
  return (
    <div
      className={`skeleton ${rounded ? "rounded-full" : ""} ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}

/** Lista de filas skeleton, útil para tablas/listas en carga. */
export function SkeletonList({ rows = 4, className = "" }: { rows?: number; className?: string }) {
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-11 w-11" rounded />
          <div className="flex-1 flex flex-col gap-2">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="h-8 w-20" />
        </div>
      ))}
    </div>
  );
}
