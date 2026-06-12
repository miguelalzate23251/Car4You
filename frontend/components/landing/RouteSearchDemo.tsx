"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";

const PARES: [string, string][] = [
  ["Medellín", "Bogotá"],
  ["Envigado", "U. de A."],
  ["Laureles", "El Poblado"],
  ["Itagüí", "Sabaneta"],
];

/** Barra de búsqueda "viva": escribe origen → destino en bucle (efecto typewriter). */
export default function RouteSearchDemo() {
  const [i, setI] = useState(0);
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");

  useEffect(() => {
    const [O, D] = PARES[i];
    let cancelled = false;
    const timers: number[] = [];
    const wait = (ms: number) => new Promise<void>((r) => { timers.push(window.setTimeout(r, ms)); });

    (async () => {
      setOrigen(""); setDestino("");
      for (let k = 1; k <= O.length; k++) { if (cancelled) return; setOrigen(O.slice(0, k)); await wait(55); }
      await wait(250);
      for (let k = 1; k <= D.length; k++) { if (cancelled) return; setDestino(D.slice(0, k)); await wait(55); }
      await wait(1700);
      if (!cancelled) setI((p) => (p + 1) % PARES.length);
    })();

    return () => { cancelled = true; timers.forEach((t) => window.clearTimeout(t)); };
  }, [i]);

  const escribiendoDestino = origen === PARES[i][0];

  return (
    <div className="float-card p-3 flex items-center gap-2">
      <div className="flex-1 grid grid-cols-1 gap-1.5">
        <div className="flex items-center gap-2 rounded-lg bg-(--bg-tertiary) px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-(--accent-500) shrink-0" />
          <span className="text-sm font-medium text-(--text) truncate">
            {origen}
            {!escribiendoDestino && <span className="inline-block w-0.5 h-4 bg-(--accent-400) ml-0.5 animate-pulse-subtle align-middle" />}
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-(--bg-tertiary) px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-(--mob-cyan) shrink-0" />
          <span className="text-sm font-medium text-(--text) truncate">
            {destino}
            {escribiendoDestino && <span className="inline-block w-0.5 h-4 bg-(--mob-cyan) ml-0.5 animate-pulse-subtle align-middle" />}
          </span>
        </div>
      </div>
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        className="grid place-items-center h-12 w-12 rounded-xl text-white shrink-0"
        style={{ background: "var(--gradient-route)" }}
      >
        <Search className="h-5 w-5" />
      </button>
    </div>
  );
}
