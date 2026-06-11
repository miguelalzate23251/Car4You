"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X, Sparkles } from "lucide-react";
import { getMascotaContenido } from "@/lib/mascota-mensajes";

const HIDDEN_KEY = "c4y_panda_hidden";
const IDLE_TIP = 25; // s sin actividad → empieza a dar tips
const IDLE_SLEEP = 75; // s sin actividad → se duerme
const TIP_ROTATE = 11; // s entre tips

/** Robot SVG (Robi) — copiloto amigable. `sleeping` cierra los ojos feliz. */
function RobotSVG({ sleeping }: { sleeping: boolean }) {
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="robi-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbfcff" />
          <stop offset="100%" stopColor="#dbe2ee" />
        </linearGradient>
        <radialGradient id="robi-screen" cx="50%" cy="42%" r="72%">
          <stop offset="0%" stopColor="#26354c" />
          <stop offset="100%" stopColor="#151e2c" />
        </radialGradient>
        <radialGradient id="robi-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#5eead4" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* antena con luz (color del rol) */}
      <line x1="60" y1="27" x2="60" y2="15" stroke="#b9c2d4" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="12" r="9" fill="var(--accent-400, #818CF8)" opacity="0.25"
        className={sleeping ? "" : "animate-pulse-subtle"} />
      <circle cx="60" cy="12" r="4.5" fill="var(--accent-400, #818CF8)" />

      {/* orejas / piezas laterales */}
      <rect x="15" y="56" width="8" height="22" rx="4" fill="#c4ccdb" />
      <rect x="97" y="56" width="8" height="22" rx="4" fill="#c4ccdb" />

      {/* cabeza (squircle) */}
      <rect x="24" y="26" width="72" height="76" rx="26" fill="url(#robi-body)" stroke="#cfd6e4" strokeWidth="1.5" />
      {/* brillo superior sutil */}
      <ellipse cx="60" cy="36" rx="22" ry="7" fill="#ffffff" opacity="0.45" />

      {/* visor / pantalla */}
      <rect x="32" y="45" width="56" height="40" rx="18" fill="url(#robi-screen)" />

      {sleeping ? (
        <>
          {/* ojos durmiendo (^ ^) */}
          <path d="M42 63 q5 -6 10 0" stroke="#5eead4" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M68 63 q5 -6 10 0" stroke="#5eead4" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* ojos grandes brillantes con halo */}
          <circle cx="47" cy="62" r="9" fill="url(#robi-glow)" />
          <circle cx="73" cy="62" r="9" fill="url(#robi-glow)" />
          <g className="panda-eye">
            <circle cx="47" cy="62" r="5.6" fill="#67e8d8" />
            <circle cx="45.1" cy="60.1" r="1.8" fill="#ffffff" />
          </g>
          <g className="panda-eye">
            <circle cx="73" cy="62" r="5.6" fill="#67e8d8" />
            <circle cx="71.1" cy="60.1" r="1.8" fill="#ffffff" />
          </g>
          {/* sonrisa en pantalla */}
          <path d="M52 74 q8 6 16 0" stroke="#5eead4" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </>
      )}

      {/* cachetes sutiles (calidez, no infantil) */}
      <ellipse cx="40" cy="92" rx="5" ry="3.1" fill="#ff9bb3" opacity="0.3" />
      <ellipse cx="80" cy="92" rx="5" ry="3.1" fill="#ff9bb3" opacity="0.3" />
    </svg>
  );
}

export default function PandaMascot() {
  const pathname = usePathname() || "/";
  const [mounted, setMounted] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [bubbleOpen, setBubbleOpen] = useState(true);
  const [idle, setIdle] = useState(0);

  // Montaje + preferencia guardada
  useEffect(() => {
    setMounted(true);
    try {
      setHidden(localStorage.getItem(HIDDEN_KEY) === "1");
    } catch {
      /* no-op */
    }
  }, []);

  // Detector de inactividad: cuenta segundos; cualquier actividad lo resetea
  useEffect(() => {
    const reset = () => setIdle(0);
    const events = ["mousemove", "keydown", "scroll", "touchstart", "click"];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    const iv = window.setInterval(() => setIdle((s) => s + 1), 1000);
    return () => {
      events.forEach((e) => window.removeEventListener(e, reset));
      window.clearInterval(iv);
    };
  }, []);

  // Al cambiar de página: reabrir burbuja y reiniciar inactividad
  useEffect(() => {
    setIdle(0);
    setBubbleOpen(true);
  }, [pathname]);

  if (!mounted || hidden) {
    // Botón pequeño para volver a invocar a Robi si está oculto
    if (mounted && hidden) {
      return (
        <button
          onClick={() => {
            setHidden(false);
            try { localStorage.setItem(HIDDEN_KEY, "0"); } catch {}
            setBubbleOpen(true);
            setIdle(0);
          }}
          className="fixed bottom-4 right-4 z-[60] grid place-items-center h-12 w-12 rounded-full shadow-lg border border-(--border) bg-(--bg-secondary) hover:scale-105 transition-transform"
          aria-label="Mostrar a Robi"
          title="Mostrar a Robi"
        >
          <span className="text-2xl">🤖</span>
        </button>
      );
    }
    return null;
  }

  const { saludo, tips } = getMascotaContenido(pathname);
  const sleeping = idle >= IDLE_SLEEP;
  const showingTip = idle >= IDLE_TIP && !sleeping && tips.length > 0;
  const tipIndex = showingTip ? Math.floor((idle - IDLE_TIP) / TIP_ROTATE) % tips.length : 0;
  const mensaje = sleeping ? "Zzz... aquí estaré si me necesitas 🤖" : showingTip ? tips[tipIndex] : saludo;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-2 pointer-events-none">
      {/* Burbuja de diálogo */}
      {bubbleOpen && (
        <div
          key={mensaje}
          className="panda-bubble pointer-events-auto relative max-w-[260px] rounded-2xl rounded-br-sm bg-(--bg-card) border border-(--border-accent) shadow-xl p-3.5 pr-8"
        >
          <p className="text-sm text-(--text) leading-snug m-0">{mensaje}</p>
          {showingTip && (
            <span className="mt-1.5 inline-flex items-center gap-1 text-[0.65rem] font-semibold uppercase tracking-wider text-(--accent-400)">
              <Sparkles className="h-3 w-3" /> Idea de Robi
            </span>
          )}
          <button
            onClick={() => setBubbleOpen(false)}
            className="absolute top-2 right-2 grid place-items-center h-5 w-5 rounded-full text-(--text-subtle) hover:text-(--text) hover:bg-(--bg-tertiary) transition-colors"
            aria-label="Cerrar mensaje"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Panda */}
      <div className="pointer-events-auto relative flex items-end gap-1">
        {/* Zzz cuando duerme */}
        {sleeping && (
          <div className="panda-zzz absolute -top-2 -left-1 text-(--accent-400) font-bold select-none" aria-hidden="true">
            <span className="text-xs">z</span>
          </div>
        )}

        <button
          onClick={() => {
            setBubbleOpen((v) => !v);
            setIdle(0);
          }}
          className={`grid place-items-center h-[88px] w-[88px] rounded-full bg-(--bg-secondary) border border-(--border) shadow-xl transition-transform hover:scale-105 active:scale-95 ${sleeping ? "" : "panda-float"}`}
          aria-label="Hablar con Robi, la mascota"
          title="Robi"
        >
          <div className="w-[68px] h-[68px]">
            <RobotSVG sleeping={sleeping} />
          </div>
        </button>

        {/* Ocultar a Robi */}
        <button
          onClick={() => {
            setHidden(true);
            try { localStorage.setItem(HIDDEN_KEY, "1"); } catch {}
          }}
          className="absolute -top-1 -right-1 grid place-items-center h-6 w-6 rounded-full bg-(--bg-secondary) border border-(--border) text-(--text-subtle) hover:text-(--danger) shadow transition-colors"
          aria-label="Ocultar a Robi"
          title="Ocultar a Robi"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
