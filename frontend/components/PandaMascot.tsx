"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X, Sparkles } from "lucide-react";
import { getMascotaContenido, REACCIONES, MENSAJE_SCROLL } from "@/lib/mascota-mensajes";
import RobiSvg, { type RobiMood } from "@/components/RobiSvg";

const HIDDEN_KEY = "c4y_panda_hidden";
const IDLE_TIP = 25; // s sin actividad → empieza a dar tips
const IDLE_SLEEP = 75; // s sin actividad → se duerme
const TIP_ROTATE = 11; // s entre tips

export default function PandaMascot() {
  const pathname = usePathname() || "/";
  const [mounted, setMounted] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [bubbleOpen, setBubbleOpen] = useState(true);
  const [idle, setIdle] = useState(0);
  const [reaction, setReaction] = useState<string | null>(null);
  const [greeting, setGreeting] = useState(true);
  const [deep, setDeep] = useState(false);
  const reactionTimer = useRef<number | undefined>(undefined);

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

  // Al cambiar de página: saludo, reabrir burbuja y reiniciar inactividad
  useEffect(() => {
    setIdle(0);
    setBubbleOpen(true);
    setReaction(null);
    setGreeting(true);
    const t = window.setTimeout(() => setGreeting(false), 4500);
    return () => window.clearTimeout(t);
  }, [pathname]);

  // Scroll profundo → Robi se "emociona" cerca del final (con histéresis)
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      if (max <= 0) return;
      const frac = window.scrollY / max;
      setDeep((d) => (d ? frac > 0.5 : frac > 0.65));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  // Faceta (mood) + mensaje según la interacción
  let mood: RobiMood;
  let mensaje: string;
  if (sleeping) { mood = "sleep"; mensaje = "Zzz... aquí estaré si me necesitas 🤖"; }
  else if (reaction) { mood = "wink"; mensaje = reaction; }
  else if (deep) { mood = "sorpresa"; mensaje = MENSAJE_SCROLL; }
  else if (greeting) { mood = "saludo"; mensaje = saludo; }
  else if (showingTip) { mood = "idle"; mensaje = tips[tipIndex]; }
  else { mood = "feliz"; mensaje = saludo; }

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
        {mood === "sleep" && (
          <div className="panda-zzz absolute -top-2 -left-1 text-(--accent-400) font-bold select-none" aria-hidden="true">
            <span className="text-xs">z</span>
          </div>
        )}

        <button
          onClick={() => {
            const msg = REACCIONES[Math.floor(Math.random() * REACCIONES.length)];
            setReaction(msg);
            setBubbleOpen(true);
            setIdle(0);
            window.clearTimeout(reactionTimer.current);
            reactionTimer.current = window.setTimeout(() => setReaction(null), 3500);
          }}
          className={`grid place-items-center h-[88px] w-[88px] rounded-full bg-(--bg-secondary) border border-(--border) shadow-xl transition-transform hover:scale-105 active:scale-95 ${mood === "sleep" ? "" : "panda-float"}`}
          aria-label="Hablar con Robi, la mascota"
          title="Robi"
        >
          <div className="w-[68px] h-[68px]">
            <RobiSvg mood={mood} />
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
