"use client";

import { useState, useEffect, useMemo } from "react";
import { Star, User, MapPin, Calendar, AlertCircle, Send, X, CheckCircle2 } from "lucide-react";

interface Calificacion {
  id_calificacion: number;
  calificacion: number;
  comentario: string;
  tipo_calificacion: string;
  fecha_calificacion: string;
  calificador: string;
  origen: string;
  destino: string;
}

interface ReservaBackend {
  id_reserva: number;
  id_viaje: number;
  origen: string;
  destino: string;
  conductor: string;
  id_conductor: number;
  fecha_inicio: string;
  estado_reserva: string;
}

function Estrellas({ valor, max = 5 }: { valor: number; max?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star key={i} className={`h-4 w-4 ${i < Math.round(valor) ? "text-yellow-400 fill-yellow-400" : "text-(--border)"}`} />
      ))}
    </div>
  );
}

function EstrellasInteractivas({ valor, onChange }: { valor: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button"
          onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)}
          onClick={() => onChange(i)}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-(--accent-500) rounded">
          <Star className={`h-7 w-7 transition-colors ${i <= (hover || valor) ? "text-yellow-400 fill-yellow-400" : "text-(--border) hover:text-yellow-300"}`} />
        </button>
      ))}
    </div>
  );
}

function formatFecha(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" });
}

function esCompletado(estado: string | undefined | null) {
  const e = String(estado || "").toLowerCase();
  return e.includes("complet") || e.includes("confirm") || e.includes("finaliz");
}

const LABELS = ["", "Muy malo", "Malo", "Regular", "Bueno", "Excelente"];

export default function CalificacionesPage() {
  const [calificaciones, setCalificaciones] = useState<Calificacion[]>([]);
  const [reservas, setReservas] = useState<ReservaBackend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ id_viaje: 0, id_calificado: 0, calificacion: 0, comentario: "", conductor: "" });
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

  const cargarDatos = async (uid: number) => {
    const [calRes, resRes] = await Promise.all([
      fetch(`${BACKEND}/api/pasajero/calificaciones/${uid}`, { credentials: "include" }),
      fetch(`${BACKEND}/api/pasajero/reservas/${uid}`, { credentials: "include" }),
    ]);
    const [calData, resData] = await Promise.all([calRes.json(), resRes.json()]);
    if (calRes.ok && calData?.success) setCalificaciones(Array.isArray(calData.data) ? calData.data : []);
    if (resRes.ok && resData?.success) setReservas(Array.isArray(resData.data) ? resData.data : []);
  };

  useEffect(() => {
    const init = async () => {
      try {
        const meRes = await fetch("/api/me", { credentials: "include" });
        const meData = await meRes.json();
        if (!meRes.ok || !meData?.data?.userId) { setError("No se pudo obtener la sesión"); return; }
        const uid = Number(meData.data.userId);
        setUserId(uid);
        await cargarDatos(uid);
      } catch {
        setError("Error de conexión con el servidor");
      } finally {
        setLoading(false);
      }
    };
    init();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const promedio = useMemo(() => {
    if (!calificaciones.length) return 0;
    return calificaciones.reduce((s, c) => s + Number(c.calificacion), 0) / calificaciones.length;
  }, [calificaciones]);

  const viajesCalificables = useMemo(() => reservas.filter((r) => esCompletado(r.estado_reserva)), [reservas]);

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.calificacion) { setNotice({ tipo: "error", texto: "Selecciona una puntuación" }); return; }
    setSending(true);
    try {
      const res = await fetch(`${BACKEND}/api/pasajero/calificaciones`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id_viaje: formData.id_viaje, id_calificado: formData.id_calificado, calificacion: formData.calificacion, comentario: formData.comentario || null }),
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setNotice({ tipo: "ok", texto: "¡Calificación enviada exitosamente!" });
        setShowForm(false);
        setFormData({ id_viaje: 0, id_calificado: 0, calificacion: 0, comentario: "", conductor: "" });
        if (userId) await cargarDatos(userId);
      } else {
        setNotice({ tipo: "error", texto: data?.message || "Error al enviar calificación" });
      }
    } catch {
      setNotice({ tipo: "error", texto: "Error de conexión" });
    } finally {
      setSending(false);
      setTimeout(() => setNotice(null), 4000);
    }
  };

  return (
    <div className="space-y-8 reveal">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <p className="section-eyebrow">Comunidad</p>
          <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
              className="text-3xl font-bold text-(--text)">
            Calificaciones
          </h1>
          <p className="text-sm text-(--text-secondary)">
            Calificaciones recibidas y conductores que puedes evaluar.
          </p>
        </div>
        {viajesCalificables.length > 0 && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-(--accent-600) hover:bg-(--accent-500) text-white font-semibold transition-all duration-200 hover-lift shadow-lg shadow-(--accent-600)/30 text-sm"
          >
            <Star className="h-4 w-4" />
            Calificar conductor
          </button>
        )}
      </div>

      {/* Promedio */}
      {!loading && calificaciones.length > 0 && (
        <div className="card-interactive reveal-1 rounded-2xl bg-gradient-to-br from-(--accent-600)/15 to-(--violet-500)/8 border border-(--accent-500)/25 p-6 flex items-center gap-6">
          <div className="text-center">
            <p className="stat-number text-5xl font-bold text-(--accent-400)">{promedio.toFixed(1)}</p>
            <p className="text-xs text-(--text-secondary) mt-1">de 5.0</p>
          </div>
          <div className="space-y-2">
            <Estrellas valor={promedio} />
            <p className="text-sm text-(--text-secondary)">
              Basado en {calificaciones.length} calificación{calificaciones.length !== 1 ? "es" : ""} recibidas
            </p>
          </div>
        </div>
      )}

      {/* Notice */}
      {notice && (
        <div role={notice.tipo === "error" ? "alert" : "status"}
          className={`flex items-center gap-3 p-4 rounded-xl border text-sm font-semibold animate-fade-in ${
            notice.tipo === "ok"
              ? "bg-(--success)/8 border-(--success)/25 text-(--success)"
              : "bg-(--danger)/8  border-(--danger)/25  text-(--danger)"
          }`}>
          {notice.tipo === "ok" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          {notice.texto}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-(--danger)/8 border border-(--danger)/25 text-(--danger)">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Modal Calificar */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-(--bg-secondary) border border-(--border) rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
                  className="text-lg font-bold text-(--text)">
                Calificar Conductor
              </h2>
              <button onClick={() => setShowForm(false)}
                className="p-2 rounded-lg hover:bg-(--bg-tertiary) text-(--text-secondary) transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleEnviar} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-(--text) mb-2">Viaje completado</label>
                <select
                  className="w-full px-4 py-2.5 rounded-xl border border-(--border) bg-(--bg) text-(--text) focus:ring-2 focus:ring-(--accent-500) outline-none text-sm"
                  value={formData.id_viaje}
                  onChange={(e) => {
                    const r = viajesCalificables.find((v) => v.id_viaje === Number(e.target.value));
                    setFormData((p) => ({ ...p, id_viaje: Number(e.target.value), id_calificado: r?.id_conductor || 0, conductor: r?.conductor || "" }));
                  }}
                  required
                >
                  <option value={0}>Seleccionar viaje…</option>
                  {viajesCalificables.map((r) => (
                    <option key={r.id_viaje} value={r.id_viaje}>
                      {r.origen} → {r.destino} · {r.conductor}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-(--text) mb-3">Puntuación</label>
                <EstrellasInteractivas valor={formData.calificacion} onChange={(v) => setFormData((p) => ({ ...p, calificacion: v }))} />
                {formData.calificacion > 0 && (
                  <p className="text-sm text-(--accent-400) mt-2 font-medium">{LABELS[formData.calificacion]}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-(--text) mb-2">Comentario <span className="text-(--text-subtle) font-normal">(opcional)</span></label>
                <textarea
                  rows={3}
                  placeholder="Comparte tu experiencia con este conductor…"
                  value={formData.comentario}
                  onChange={(e) => setFormData((p) => ({ ...p, comentario: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-(--border) bg-(--bg) text-(--text) placeholder:text-(--text-subtle) focus:ring-2 focus:ring-(--accent-500) outline-none resize-none text-sm"
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-(--border) text-(--text-secondary) hover:bg-(--bg-tertiary) font-semibold transition-colors text-sm">
                  Cancelar
                </button>
                <button type="submit" disabled={sending || !formData.calificacion}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-(--accent-600) hover:bg-(--accent-500) disabled:opacity-50 text-white font-semibold transition-colors text-sm">
                  <Send className="h-4 w-4" />
                  {sending ? "Enviando…" : "Enviar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="py-16 flex flex-col items-center gap-4">
          <div className="h-9 w-9 rounded-full border-4 border-(--accent-500) border-t-transparent animate-spin" />
          <p className="text-sm text-(--text-secondary)">Cargando calificaciones…</p>
        </div>
      )}

      {/* Lista */}
      {!loading && !error && calificaciones.length > 0 && (
        <div className="space-y-3">
          <h2 style={{ fontFamily: "var(--font-display)" }}
              className="text-base font-bold text-(--text)">
            Calificaciones recibidas
          </h2>
          {calificaciones.map((c) => (
            <div key={c.id_calificacion}
              className="card-interactive rounded-2xl bg-(--bg-secondary) border border-(--border) p-5 hover:border-(--border-accent) transition-all duration-200">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-(--accent-600)/20">
                    <User className="h-4 w-4 text-(--accent-400)" />
                  </div>
                  <div>
                    <p className="font-semibold text-(--text) text-sm">{c.calificador}</p>
                    <p className="text-xs text-(--text-subtle)">{c.tipo_calificacion}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <Estrellas valor={Number(c.calificacion)} />
                  <p className="text-xs text-(--text-secondary) mt-1 flex items-center gap-1 justify-end">
                    <Calendar className="h-3 w-3" />
                    {formatFecha(c.fecha_calificacion)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-(--text-secondary) mb-2">
                <MapPin className="h-3.5 w-3.5 text-(--accent-400)" />
                {c.origen} → {c.destino}
              </div>
              {c.comentario && (
                <p className="text-sm text-(--text) bg-(--bg-tertiary) rounded-xl px-4 py-3 italic border-l-2 border-(--accent-500)/40">
                  &ldquo;{c.comentario}&rdquo;
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && calificaciones.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-(--border) bg-(--bg-secondary)/50 p-16 text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-(--accent-600)/10 flex items-center justify-center">
            <Star className="h-7 w-7 text-(--accent-400) opacity-60" />
          </div>
          <p style={{ fontFamily: "var(--font-display)" }}
             className="text-(--text) font-bold text-lg">Sin calificaciones aún</p>
          <p className="text-sm text-(--text-secondary) max-w-xs mx-auto">
            Las calificaciones que recibas de conductores aparecerán aquí.
          </p>
        </div>
      )}
    </div>
  );
}
