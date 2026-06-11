"use client";

import { Car, MapPin, Navigation } from "lucide-react";

/**
 * RouteMap — visual del hero: un mapa estilizado con una ruta que se dibuja,
 * pins de salida/destino y un auto que recorre el camino. Todo en SVG + CSS,
 * sin dependencias externas ni llamadas de red.
 */
export default function RouteMap() {
  return (
    <div className="relative w-full max-w-[480px] aspect-[4/5] mx-auto">
      {/* Marco del teléfono */}
      <div className="absolute inset-0 rounded-[2.5rem] border border-(--border-light) bg-(--bg-card) shadow-2xl overflow-hidden float-card">
        {/* Mapa */}
        <div className="absolute inset-0 map-bg" style={{ background: "var(--gradient-route-soft)" }} />

        {/* SVG de la ruta */}
        <svg
          viewBox="0 0 400 500"
          className="absolute inset-0 w-full h-full"
          fill="none"
          aria-hidden="true"
        >
          {/* Calles tenues */}
          <g stroke="var(--map-line)" strokeWidth="10">
            <line x1="0" y1="120" x2="400" y2="120" />
            <line x1="0" y1="300" x2="400" y2="300" />
            <line x1="110" y1="0" x2="110" y2="500" />
            <line x1="300" y1="0" x2="300" y2="500" />
          </g>

          {/* Ruta base (glow) */}
          <path
            d="M70 410 C 70 320, 200 320, 200 240 S 330 150, 330 90"
            stroke="url(#routeGrad)"
            strokeWidth="14"
            strokeLinecap="round"
            opacity="0.18"
          />
          {/* Ruta dibujada */}
          <path
            d="M70 410 C 70 320, 200 320, 200 240 S 330 150, 330 90"
            stroke="url(#routeGrad)"
            strokeWidth="5"
            strokeLinecap="round"
            pathLength={1}
            className="route-draw"
          />
          {/* Flujo de guiones (movimiento) */}
          <path
            d="M70 410 C 70 320, 200 320, 200 240 S 330 150, 330 90"
            stroke="#fff"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.55"
            className="route-flow"
          />

          {/* Auto que recorre la ruta */}
          <g
            style={{
              offsetPath:
                "path('M70 410 C 70 320, 200 320, 200 240 S 330 150, 330 90')",
              animation: "carMove 5s linear infinite",
            }}
          >
            <circle r="13" fill="var(--accent-600)" />
            <circle r="13" fill="none" stroke="#fff" strokeWidth="2" opacity="0.6" />
          </g>

          <defs>
            <linearGradient id="routeGrad" x1="0" y1="500" x2="400" y2="0">
              <stop offset="0%" stopColor="#6366F1" />
              <stop offset="55%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
        </svg>

        {/* Pin de salida */}
        <div className="absolute pin-drop" style={{ left: "12%", top: "78%" }}>
          <div className="flex items-center gap-2 -translate-y-full">
            <span className="grid place-items-center h-9 w-9 rounded-full bg-(--accent-600) text-white shadow-lg shadow-(--accent-600)/50">
              <MapPin className="h-4 w-4" />
            </span>
          </div>
        </div>

        {/* Pin de destino */}
        <div className="absolute pin-drop" style={{ left: "80%", top: "16%", animationDelay: "0.5s" }}>
          <div className="flex items-center gap-2 -translate-y-full">
            <span className="grid place-items-center h-9 w-9 rounded-full bg-(--mob-cyan) text-[#0F172A] shadow-lg shadow-cyan-400/50">
              <Navigation className="h-4 w-4" />
            </span>
          </div>
        </div>

        {/* Tarjeta flotante: viaje en curso */}
        <div className="absolute left-4 right-4 bottom-4 float-card p-4 animate-slide-up" style={{ animationDelay: "0.8s" }}>
          <div className="flex items-center gap-3">
            <span className="grid place-items-center h-11 w-11 rounded-xl bg-(--gradient-route) text-white shrink-0"
              style={{ background: "var(--gradient-route)" }}>
              <Car className="h-5 w-5" />
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-(--text) m-0 truncate">Medellín → Bogotá</p>
                <span className="live-chip !px-2 !py-0.5 !text-[0.6rem]">
                  <span className="live-dot" /> En vivo
                </span>
              </div>
              <p className="text-xs text-(--text-muted) m-0 mt-0.5">3 asientos · sale 8:00 AM · $35.000</p>
            </div>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-(--bg-tertiary) overflow-hidden">
            <div className="h-full rounded-full route-draw" style={{ width: "62%", background: "var(--gradient-route)" }} />
          </div>
        </div>
      </div>

      {/* Glow detrás del teléfono */}
      <div
        className="absolute -inset-8 -z-10 blur-3xl opacity-60"
        style={{ background: "radial-gradient(ellipse at center, rgba(34,211,238,0.18), rgba(99,102,241,0.14), transparent 70%)" }}
        aria-hidden="true"
      />
    </div>
  );
}
