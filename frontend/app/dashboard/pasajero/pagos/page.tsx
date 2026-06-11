"use client";

import { useState, useEffect, useMemo } from "react";
import { CreditCard, DollarSign, CheckCircle2, Clock, AlertCircle, MapPin, Calendar, Wallet } from "lucide-react";

interface Pago {
  id_pago: number;
  monto: number;
  fecha_pago: string;
  metodo_pago: string;
  estado_pago: string;
  origen: string;
  destino: string;
  fecha_viaje: string;
}

function estadoBadgeClass(estado: string) {
  const e = estado?.toLowerCase() || "";
  if (e.includes("complet") || e.includes("exitoso")) return "bg-(--success)/15 text-(--success) border-(--success)/25";
  if (e.includes("fallid") || e.includes("rechaz"))   return "bg-(--danger)/15  text-(--danger)  border-(--danger)/25";
  return "bg-(--warning)/15 text-(--warning) border-(--warning)/25";
}

function formatFecha(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" });
}

export default function PagosPage() {
  const [pagos, setPagos] = useState<Pago[]>([]);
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
        const res = await fetch(`${BACKEND}/api/pasajero/pagos/${uid}`, { credentials: "include" });
        const data = await res.json();
        if (res.ok && data?.success && Array.isArray(data.data)) {
          setPagos(data.data);
        } else {
          setError(data?.message || "Error al cargar pagos");
        }
      } catch {
        setError("Error de conexión con el servidor");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [BACKEND]);

  const stats = useMemo(() => {
    const total = pagos.reduce((s, p) => s + Number(p.monto || 0), 0);
    const completados = pagos.filter((p) => p.estado_pago?.toLowerCase().includes("complet")).length;
    const metodos = pagos.reduce<Record<string, number>>((acc, p) => {
      const m = p.metodo_pago || "Desconocido";
      acc[m] = (acc[m] || 0) + 1;
      return acc;
    }, {});
    const metodoTop = Object.entries(metodos).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
    return { total, completados, metodoTop, cantidad: pagos.length };
  }, [pagos]);

  return (
    <div className="space-y-8 reveal">
      {/* Header */}
      <div className="space-y-1">
        <p className="section-eyebrow">Finanzas</p>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
            className="text-3xl font-bold text-(--text)">
          Pagos
        </h1>
        <p className="text-sm text-(--text-secondary)">Todas tus transacciones realizadas en Car4You.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total pagado",     value: loading ? "—" : `$${stats.total.toLocaleString("es-CO")}`, icon: DollarSign,  bg: "bg-(--accent-600)/15",  text: "text-(--accent-400)" },
          { label: "Completados",      value: loading ? "—" : stats.completados,                         icon: CheckCircle2,bg: "bg-(--success)/15",      text: "text-(--success)"    },
          { label: "Método frecuente", value: loading ? "—" : stats.metodoTop,                           icon: Wallet,      bg: "bg-(--violet-500)/15",   text: "text-(--violet-400)" },
        ].map((s, i) => (
          <div key={s.label}
            className={`card-interactive reveal-${i + 1} rounded-2xl bg-(--bg-secondary) border border-(--border) p-5 flex items-center gap-4`}>
            <div className={`p-3 rounded-xl ${s.bg} flex-shrink-0`}>
              <s.icon className={`h-5 w-5 ${s.text}`} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-(--text-secondary) uppercase tracking-wider font-semibold">{s.label}</p>
              <p className="stat-number text-xl font-bold text-(--text) truncate">{s.value}</p>
            </div>
          </div>
        ))}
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
          <p className="text-sm text-(--text-secondary)">Cargando historial de pagos…</p>
        </div>
      )}

      {/* Lista */}
      {!loading && !error && pagos.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-(--border) bg-(--bg-secondary)">
          <div className="bg-gradient-to-r from-(--accent-600)/10 to-transparent border-b border-(--border) px-6 py-4 flex items-center gap-3">
            <CreditCard className="h-4 w-4 text-(--accent-400)" />
            <h2 style={{ fontFamily: "var(--font-display)" }}
                className="font-bold text-(--text)">
              Transacciones
              <span className="ml-2 text-sm font-normal text-(--text-secondary)">({stats.cantidad})</span>
            </h2>
          </div>
          <div className="divide-y divide-(--border)/60">
            {pagos.map((p) => (
              <div key={p.id_pago}
                className="px-6 py-5 hover:bg-(--bg-tertiary) transition-colors duration-200">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 text-(--text) font-semibold truncate">
                        <MapPin className="h-4 w-4 text-(--accent-400) flex-shrink-0" />
                        {p.origen} → {p.destino}
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${estadoBadgeClass(p.estado_pago)}`}>
                        {p.estado_pago}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-(--text-secondary) flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Pago: {formatFecha(p.fecha_pago)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Viaje: {formatFecha(p.fecha_viaje)}
                      </span>
                      <span className="flex items-center gap-1">
                        <CreditCard className="h-3 w-3" />
                        {p.metodo_pago}
                      </span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="stat-number text-xl font-bold text-(--accent-400)">
                      ${Number(p.monto).toLocaleString("es-CO")}
                    </p>
                    <p className="text-xs text-(--text-subtle)">COP</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && pagos.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-(--border) bg-(--bg-secondary)/50 p-16 text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-(--accent-600)/10 flex items-center justify-center">
            <CreditCard className="h-7 w-7 text-(--accent-400) opacity-60" />
          </div>
          <p style={{ fontFamily: "var(--font-display)" }}
             className="text-(--text) font-bold text-lg">Sin pagos registrados</p>
          <p className="text-sm text-(--text-secondary) max-w-xs mx-auto">
            Tus pagos aparecerán aquí después de completar un viaje.
          </p>
        </div>
      )}
    </div>
  );
}
