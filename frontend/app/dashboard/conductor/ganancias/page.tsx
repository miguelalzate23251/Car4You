"use client";

import { useState, useEffect, useMemo } from "react";
import { DollarSign, TrendingUp, MapPin, Calendar, Users, AlertCircle } from "lucide-react";

interface Viaje {
  id_viaje: number;
  origen: string;
  destino: string;
  precio: number;
  fecha_inicio: string;
  pasajeros_confirmados: number;
  estado_nombre?: string;
}

function formatFecha(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-CO", { day: "2-digit", month: "short" });
}

export default function GananciasConductorPage() {
  const [viajes, setViajes] = useState<Viaje[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const meRes = await fetch("/api/me", { credentials: "include" });
        const meData = await meRes.json();
        if (!meRes.ok || !meData?.data?.userId) { setError("No se pudo obtener la sesión"); return; }
        const uid = meData.data.userId;
        const res = await fetch(`/api/conductor/viajes/${uid}`, { credentials: "include" });
        const data = await res.json();
        if (res.ok && data?.success && Array.isArray(data.data)) {
          setViajes(data.data);
        } else {
          setError(data?.message || "Error al cargar datos");
        }
      } catch {
        setError("Error de conexión");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const stats = useMemo(() => {
    const conPasajeros = viajes.filter((v) => Number(v.pasajeros_confirmados) > 0);
    const total = conPasajeros.reduce((s, v) => s + Number(v.precio || 0) * Number(v.pasajeros_confirmados || 0), 0);
    const promedio = conPasajeros.length > 0 ? total / conPasajeros.length : 0;
    return { total, promedio, cantidad: conPasajeros.length };
  }, [viajes]);

  return (
    <div className="space-y-8 reveal">
      <div className="space-y-1">
        <p className="section-eyebrow">Finanzas</p>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
            className="text-3xl font-bold text-(--text)">
          Ganancias
        </h1>
        <p className="text-sm text-(--text-secondary)">Resumen de tus ingresos por viajes.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Ingresos totales",   value: loading ? "—" : `$${stats.total.toLocaleString("es-CO")}`,              icon: DollarSign,  bg: "bg-(--accent-600)/15",  text: "text-(--accent-400)"  },
          { label: "Promedio por viaje", value: loading ? "—" : `$${Math.round(stats.promedio).toLocaleString("es-CO")}`, icon: TrendingUp,  bg: "bg-(--success)/15",     text: "text-(--success)"     },
          { label: "Viajes con ingresos",value: loading ? "—" : stats.cantidad,                                           icon: Users,       bg: "bg-(--violet-500)/15",  text: "text-(--violet-400)"  },
        ].map((s, i) => (
          <div key={s.label}
            className={`card-interactive reveal-${i + 1} rounded-2xl bg-(--bg-secondary) border border-(--border) p-5 flex items-center gap-4`}>
            <div className={`p-3 rounded-xl ${s.bg} shrink-0`}>
              <s.icon className={`h-5 w-5 ${s.text}`} />
            </div>
            <div>
              <p className="text-xs text-(--text-secondary) uppercase tracking-wider font-semibold">{s.label}</p>
              <p className="stat-number text-2xl font-bold text-(--text)">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Coming soon chart placeholder */}
      <div className="card-interactive rounded-2xl bg-(--bg-secondary) border border-(--border) p-8 text-center space-y-3">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-(--accent-600)/10 flex items-center justify-center">
          <TrendingUp className="h-7 w-7 text-(--accent-400) opacity-60" />
        </div>
        <p style={{ fontFamily: "var(--font-display)" }}
           className="text-(--text) font-bold">Gráfico de ingresos</p>
        <p className="text-sm text-(--text-secondary)">Visualización detallada disponible próximamente.</p>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-(--danger)/8 border border-(--danger)/25 text-(--danger)">
          <AlertCircle className="h-5 w-5 shrink-0" /><p className="text-sm">{error}</p>
        </div>
      )}

      {/* Desglose */}
      {!loading && !error && viajes.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-(--border) bg-(--bg-secondary)">
          <div className="bg-linear-to-r from-(--accent-600)/10 to-transparent border-b border-(--border) px-6 py-4">
            <h2 style={{ fontFamily: "var(--font-display)" }}
                className="font-bold text-(--text)">
              Desglose por viaje
            </h2>
          </div>
          <div className="divide-y divide-(--border)/60">
            {viajes.map((v) => {
              const ingreso = Number(v.precio || 0) * Number(v.pasajeros_confirmados || 0);
              return (
                <div key={v.id_viaje}
                  className="px-6 py-4 hover:bg-(--bg-tertiary) transition-colors flex items-center justify-between gap-4 flex-wrap">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold text-(--text) truncate">
                      <MapPin className="h-3.5 w-3.5 text-(--accent-400) shrink-0" />
                      {v.origen} → {v.destino}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-(--text-secondary)">
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{formatFecha(v.fecha_inicio)}</span>
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" />{v.pasajeros_confirmados} pasajeros</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`stat-number text-lg font-bold ${ingreso > 0 ? "text-(--success)" : "text-(--text-secondary)"}`}>
                      ${ingreso.toLocaleString("es-CO")}
                    </p>
                    <p className="text-xs text-(--text-subtle)">${Number(v.precio).toLocaleString("es-CO")} × {v.pasajeros_confirmados}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
