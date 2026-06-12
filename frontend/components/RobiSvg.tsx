"use client";

import { useId } from "react";

export type RobiMood = "saludo" | "feliz" | "idle" | "wink" | "sorpresa" | "sleep";

/**
 * Robi — el robot copiloto de Car4You (SVG puro). Reutilizable en la mascota
 * flotante y en el landing. `mood` cambia su expresión (cara). Mantiene `sleeping`
 * por compatibilidad (equivale a mood="sleep"). Usa `useId` para que los gradientes
 * no choquen si se renderiza más de una vez en la página.
 */
export default function RobiSvg({
  sleeping = false,
  mood,
}: {
  sleeping?: boolean;
  mood?: RobiMood;
}) {
  const uid = useId().replace(/:/g, "");
  const body = `robi-body-${uid}`;
  const screen = `robi-screen-${uid}`;
  const glow = `robi-glow-${uid}`;

  const m: RobiMood = mood ?? (sleeping ? "sleep" : "feliz");
  const antenaViva = m !== "sleep" && m !== "idle";

  // Ojos según el estado de ánimo
  const ojoBrillante = (cx: number) => (
    <>
      <circle cx={cx} cy="62" r="9" fill={`url(#${glow})`} />
      <g className="panda-eye">
        <circle cx={cx} cy="62" r="5.6" fill="#67e8d8" />
        <circle cx={cx - 1.9} cy="60.1" r="1.8" fill="#ffffff" />
      </g>
    </>
  );
  const ojoCerrado = (cx: number) => (
    <path d={`M${cx - 5} 63 q5 -6 10 0`} stroke="#5eead4" strokeWidth="2.6" fill="none" strokeLinecap="round" />
  );
  const ojoNeutro = (cx: number) => <circle cx={cx} cy="62" r="3.6" fill="#5eead4" />;
  const ojoSorpresa = (cx: number) => (
    <>
      <circle cx={cx} cy="62" r="9" fill={`url(#${glow})`} />
      <circle cx={cx} cy="62" r="6" fill="none" stroke="#67e8d8" strokeWidth="2.4" />
    </>
  );

  let ojos: React.ReactNode;
  if (m === "sleep") ojos = <>{ojoCerrado(47)}{ojoCerrado(73)}</>;
  else if (m === "idle") ojos = <>{ojoNeutro(47)}{ojoNeutro(73)}</>;
  else if (m === "wink") ojos = <>{ojoBrillante(47)}{ojoCerrado(73)}</>;
  else if (m === "sorpresa") ojos = <>{ojoSorpresa(47)}{ojoSorpresa(73)}</>;
  else ojos = <>{ojoBrillante(47)}{ojoBrillante(73)}</>; // saludo / feliz

  // Boca según el estado
  let boca: React.ReactNode;
  if (m === "sorpresa") boca = <circle cx="60" cy="76" r="2.8" fill="none" stroke="#5eead4" strokeWidth="2.2" />;
  else if (m === "idle") boca = <path d="M54 75 q6 2 12 0" stroke="#5eead4" strokeWidth="2.2" fill="none" strokeLinecap="round" />;
  else if (m === "sleep") boca = <path d="M55 74 q5 3 10 0" stroke="#5eead4" strokeWidth="2" fill="none" strokeLinecap="round" />;
  else boca = <path d="M52 73 q8 7 16 0" stroke="#5eead4" strokeWidth="2.4" fill="none" strokeLinecap="round" />; // sonrisa amplia

  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbfcff" />
          <stop offset="100%" stopColor="#dbe2ee" />
        </linearGradient>
        <radialGradient id={screen} cx="50%" cy="42%" r="72%">
          <stop offset="0%" stopColor="#26354c" />
          <stop offset="100%" stopColor="#151e2c" />
        </radialGradient>
        <radialGradient id={glow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#5eead4" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* antena con luz */}
      <line x1="60" y1="27" x2="60" y2="15" stroke="#b9c2d4" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="12" r="9" fill="var(--accent-400, #818CF8)" opacity="0.25"
        className={antenaViva ? "animate-pulse-subtle" : ""} />
      <circle cx="60" cy="12" r="4.5" fill="var(--accent-400, #818CF8)" />

      {/* orejas / piezas laterales */}
      <rect x="15" y="56" width="8" height="22" rx="4" fill="#c4ccdb" />
      <rect x="97" y="56" width="8" height="22" rx="4" fill="#c4ccdb" />

      {/* cabeza (squircle) */}
      <rect x="24" y="26" width="72" height="76" rx="26" fill={`url(#${body})`} stroke="#cfd6e4" strokeWidth="1.5" />
      <ellipse cx="60" cy="36" rx="22" ry="7" fill="#ffffff" opacity="0.45" />

      {/* visor / pantalla */}
      <rect x="32" y="45" width="56" height="40" rx="18" fill={`url(#${screen})`} />

      {ojos}
      {boca}

      {/* cachetes sutiles */}
      <ellipse cx="40" cy="92" rx="5" ry="3.1" fill="#ff9bb3" opacity="0.3" />
      <ellipse cx="80" cy="92" rx="5" ry="3.1" fill="#ff9bb3" opacity="0.3" />
    </svg>
  );
}
