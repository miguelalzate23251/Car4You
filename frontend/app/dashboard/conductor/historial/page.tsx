"use client";

import { useState, useEffect, useMemo } from "react";
import { Clock, MapPin, Calendar, DollarSign, Users, AlertCircle, CheckCircle2 } from "lucide-react";

interface Viaje {
  id_viaje: number;
  origen: string;
  destino: string;
  precio: number;
  fecha_inicio: string;
  cupos_total: number;
  pasajeros_confirmados: number;
  cupos_disponibles: number;
  id_estado_viaje: number;
  estado_nombre?: string;
}

function formatFecha(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-CO", { day: "2-digit", month: "short" });
}

function esCompletado(v: Viaje) {
  const e = String(v.estado_nombre || "").toLowerCase();
  return e.includes("complet") || e.includes("finaliz") || e.includes("cancel");
}

export default function HistorialConductorPage() {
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
          setError(data?.message || "Error al cargar historial");
        }
      } catch {
        setError("Error de conexión");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const historial = useMemo(() => viajes.filter(esCompletado), [viajes]);
  const totalIngresos = useMemo(() => historial.reduce((s, v) => s + Number(v.precio || 0) * Number(v.pasajeros_confirmados || 0), 0), [historial]);
  const totalPasajeros = useMemo(() => historial.reduce((s, v) => s + Number(v.pasajeros_confirmados || 0), 0), [historial]);

  return (
    <div className="space-y-8 reveal">
      <div className="space-y-1">
        <p className="section-eyebrow">Mis viajes</p>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
            className="text-3xl font-bold text-(--text)">
          Historial
        </h1>
        <p className="text-sm text-(--text-secondary)">Todos tus viajes completados y cancelados.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Viajes completados",    value: loading ? "—" : historial.length,                                         icon: CheckCircle2, bg: "bg-(--success)/15",    text: "text-(--success)"    },
          { label: "Pasajeros transportados",value: loading ? "—" : totalPasajeros,                                          icon: Users,        bg: "bg-(--accent-600)/15", text: "text-(--accent-400)" },
          { label: "Ingresos totales",       value: loading ? "—" : `$${totalIngresos.toLocaleString("es-CO")}`,             icon: DollarSign,   bg: "bg-(--violet-500)/15", text: "text-(--violet-400)" },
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

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-(--danger)/8 border border-(--danger)/25 text-(--danger)">
          <AlertCircle className="h-5 w-5 shrink-0" /><p className="text-sm">{error}</p>
        </div>
      )}

      {loading && (
        <div className="py-16 flex flex-col items-center gap-4">
          <div className="h-9 w-9 rounded-full border-4 border-(--accent-500) border-t-transparent animate-spin" />
          <p className="text-sm text-(--text-secondary)">Cargando historial…</p>
        </div>
      )}

      {!loading && historial.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-(--border) bg-(--bg-secondary)">
          <div className="bg-linear-to-r from-(--accent-600)/10 to-transparent border-b border-(--border) px-6 py-4 flex items-center gap-3">
            <Clock className="h-4 w-4 text-(--accent-400)" />
            <h2 style={{ fontFamily: "var(--font-display)" }}
                className="font-bold text-(--text)">
              Viajes completados
              <span className="ml-2 text-sm font-normal text-(--text-secondary)">({historial.length})</span>
            </h2>
          </div>
          <div className="divide-y divide-(--border)/60">
            {historial.map((v) => (
              <div key={v.id_viaje} className="px-6 py-5 hover:bg-(--bg-tertiary) transition-colors duration-200">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 font-semibold text-(--text) truncate">
                      <MapPin className="h-4 w-4 text-(--accent-400) shrink-0" />
                      {v.origen} → {v.destino}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-(--text-secondary) flex-wrap">
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{formatFecha(v.fecha_inicio)}</span>
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" />{v.pasajeros_confirmados} pasajeros</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="stat-number text-lg font-bold text-(--accent-400)">
                      ${(Number(v.precio) * Number(v.pasajeros_confirmados)).toLocaleString("es-CO")}
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      String(v.estado_nombre || "").toLowerCase().includes("cancel")
                        ? "bg-(--danger)/15 text-(--danger) border border-(--danger)/25"
                        : "bg-(--success)/15 text-(--success) border border-(--success)/25"
                    }`}>
                      {v.estado_nombre || "Completado"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && !error && historial.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-(--border) bg-(--bg-secondary)/50 p-16 text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-(--accent-600)/10 flex items-center justify-center">
            <Clock className="h-7 w-7 text-(--accent-400) opacity-60" />
          </div>
          <p style={{ fontFamily: "var(--font-display)" }}
             className="text-(--text) font-bold text-lg">Sin viajes completados aún</p>
          <p className="text-sm text-(--text-secondary)">Tus viajes completados aparecerán aquí.</p>
        </div>
      )}
    </div>
  );
}
