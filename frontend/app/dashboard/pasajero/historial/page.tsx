"use client";

import { useState, useEffect, useMemo } from "react";
import { Clock, MapPin, Calendar, DollarSign, User, Star, AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";

interface ReservaBackend {
  id_reserva: number;
  id_viaje: number;
  origen: string;
  destino: string;
  precio: number;
  fecha_inicio: string;
  conductor: string;
  estado_reserva: string;
}

function formatFecha(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-CO", { day: "2-digit", month: "short" });
}

function formatHora(iso: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
}

function esCompletado(estado: string | undefined | null) {
  const e = String(estado || "").toLowerCase();
  return e.includes("complet") || e.includes("confirm") || e.includes("finaliz");
}

export default function HistorialPage() {
  const [reservas, setReservas] = useState<ReservaBackend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

  useEffect(() => {
    const init = async () => {
      try {
        const meRes = await fetch("/api/me", { credentials: "include" });
        const meData = await meRes.json();
        if (!meRes.ok || !meData?.data?.userId) { setError("No se pudo obtener la sesión"); return; }
        const uid = meData.data.userId;
        const res = await fetch(`${BACKEND}/api/pasajero/reservas/${uid}`, { credentials: "include" });
        const data = await res.json();
        if (res.ok && data?.success && Array.isArray(data.data)) {
          setReservas(data.data);
        } else {
          setError(data?.message || "Error al cargar historial");
        }
      } catch {
        setError("Error de conexión con el servidor");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [BACKEND]);

  const historial = useMemo(() => reservas.filter((r) => esCompletado(r.estado_reserva)), [reservas]);
  const totalGastado = useMemo(() => historial.reduce((s, r) => s + Number(r.precio || 0), 0), [historial]);
  const conductoresUnicos = useMemo(() => new Set(historial.map((r) => r.conductor)).size, [historial]);

  const stats = [
    { label: "Viajes realizados", value: historial.length,                                         icon: CheckCircle2, tone: "success" as const },
    { label: "Total gastado",     value: `$${totalGastado.toLocaleString("es-CO")}`,               icon: DollarSign,  tone: "accent"  as const },
    { label: "Conductores",       value: conductoresUnicos,                                        icon: User,        tone: "violet"  as const },
  ];

  return (
    <div className="space-y-8 reveal">
      {/* Header */}
      <div className="space-y-1">
        <p className="section-eyebrow">Mis viajes</p>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
            className="text-3xl font-bold text-(--text)">
          Historial
        </h1>
        <p className="text-sm text-(--text-secondary)">Todos los viajes completados en Car4You.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s, i) => {
          const toneMap: Record<string, { bg: string; text: string }> = {
            success: { bg: "bg-(--success)/15",      text: "text-(--success)"    },
            accent:  { bg: "bg-(--accent-600)/15",   text: "text-(--accent-400)" },
            violet:  { bg: "bg-(--violet-500)/15",   text: "text-(--violet-400)" },
          };
          const t = toneMap[s.tone];
          return (
            <div key={s.label}
              className={`card-interactive reveal-${i + 1} rounded-2xl bg-(--bg-secondary) border border-(--border) p-5 flex items-center gap-4`}>
              <div className={`p-3 rounded-xl ${t.bg} flex-shrink-0`}>
                <s.icon className={`h-5 w-5 ${t.text}`} />
              </div>
              <div>
                <p className="text-xs text-(--text-secondary) uppercase tracking-wider font-semibold">{s.label}</p>
                <p className="stat-number text-2xl font-bold text-(--text)">
                  {loading ? "—" : s.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-(--danger)/8 border border-(--danger)/25 text-(--danger)">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="py-16 flex flex-col items-center gap-4">
          <div className="h-9 w-9 rounded-full border-4 border-(--accent-500) border-t-transparent animate-spin" />
          <p className="text-sm text-(--text-secondary)">Cargando historial…</p>
        </div>
      )}

      {/* Lista */}
      {!loading && !error && historial.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-(--border) bg-(--bg-secondary)">
          <div className="bg-gradient-to-r from-(--accent-600)/10 to-transparent border-b border-(--border) px-6 py-4 flex items-center gap-3">
            <Clock className="h-4 w-4 text-(--accent-400)" />
            <h2 style={{ fontFamily: "var(--font-display)" }}
                className="font-bold text-(--text)">
              Viajes completados
              <span className="ml-2 text-sm font-normal text-(--text-secondary)">({historial.length})</span>
            </h2>
          </div>
          <div className="divide-y divide-(--border)/60">
            {historial.map((r) => (
              <div key={r.id_reserva}
                className="px-6 py-5 hover:bg-(--bg-tertiary) transition-colors duration-200 group">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="flex items-center gap-2 font-semibold text-(--text) truncate">
                      <MapPin className="h-4 w-4 text-(--accent-400) flex-shrink-0" />
                      {r.origen} → {r.destino}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-(--text-secondary) flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatFecha(r.fecha_inicio)} · {formatHora(r.fecha_inicio)}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {r.conductor}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-right">
                      <p className="stat-number text-lg font-bold text-(--accent-400)">
                        ${Number(r.precio).toLocaleString("es-CO")}
                      </p>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-(--success)/15 text-(--success) border border-(--success)/25 font-semibold">
                        {r.estado_reserva}
                      </span>
                    </div>
                    <Link
                      href="/dashboard/pasajero/calificaciones"
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-(--accent-600)/10 text-(--accent-400) hover:bg-(--accent-600)/20 transition-colors text-sm font-semibold whitespace-nowrap border border-transparent hover:border-(--border-accent)"
                    >
                      <Star className="h-3.5 w-3.5" />
                      Calificar
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && historial.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-(--border) bg-(--bg-secondary)/50 p-16 text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-(--accent-600)/10 flex items-center justify-center">
            <Clock className="h-7 w-7 text-(--accent-400) opacity-60" />
          </div>
          <p style={{ fontFamily: "var(--font-display)" }}
             className="text-(--text) font-bold text-lg">Sin viajes completados aún</p>
          <p className="text-sm text-(--text-secondary) max-w-xs mx-auto">
            Tu historial aparecerá aquí después de completar viajes.
          </p>
        </div>
      )}
    </div>
  );
}
