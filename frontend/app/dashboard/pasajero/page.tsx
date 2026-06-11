"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  MapPin, Calendar, Users, Check, X, MessageCircle, Clock,
  Navigation, Wifi, TrendingDown,
} from "lucide-react";
import GamificationPanel from "@/components/GamificationPanel";
import { useGamificacion } from "@/hooks/useGamificacion";
import ChatModal from "@/components/ChatModal";
import type { ChatMe } from "@/hooks/useChat";
import { useNotifications } from "@/context/NotificationsContext";

const TripMapView = dynamic(() => import("@/components/TripMapView"), { ssr: false });

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

interface OracleViaje {
  id_viaje: number;
  origen: string;
  destino: string;
  precio: number;
  fecha_inicio: string;
  cupos_disponibles: number;
  conductor: string;
  placa?: string;
  modelo?: string;
  capacidad?: number;
  lat_origen?: number | null;
  lng_origen?: number | null;
  lat_destino?: number | null;
  lng_destino?: number | null;
}

interface OracleReserva {
  id_reserva: number;
  id_viaje: number;
  origen: string;
  destino: string;
  precio: number;
  fecha_inicio: string;
  conductor: string;
  estado_reserva: string;
}

function formatFecha(f: string) {
  if (!f) return "—";
  try {
    return new Date(f).toLocaleDateString("es-CO", { weekday: "short", day: "2-digit", month: "short" });
  } catch { return f; }
}

function formatHora(f: string) {
  if (!f) return "";
  try {
    return new Date(f).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit", hour12: true });
  } catch { return ""; }
}

function ConductorAvatar({ nombre }: { nombre: string }) {
  const initials = nombre.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
      style={{ background: "var(--gradient-route)" }}>
      {initials}
    </div>
  );
}

function SeatDots({ cupos }: { cupos: number }) {
  const total = Math.max(cupos, 1);
  const dots = Math.min(total, 6);
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: dots }).map((_, i) => (
        <div key={i} className="w-2.5 h-2.5 rounded-full bg-(--success)" />
      ))}
      {cupos > 6 && <span className="text-xs text-(--success) font-bold">+{cupos - 6}</span>}
    </div>
  );
}

export default function PasajeroPage() {
  const router = useRouter();
  const { unread } = useNotifications();
  const [me, setMe] = useState<ChatMe | null>(null);
  const [userName, setUserName] = useState("Pasajero");
  const [trips, setTrips] = useState<OracleViaje[]>([]);
  const [misReservas, setMisReservas] = useState<OracleReserva[]>([]);
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());
  const [chatReserva, setChatReserva] = useState<OracleReserva | null>(null);
  const [notice, setNotice] = useState<{ tipo: "ok" | "info"; texto: string } | null>(null);
  const [aceptandoId, setAceptandoId] = useState<number | null>(null);
  const [pulso, setPulso] = useState(false);
  const [negociandoId, setNegociandoId] = useState<number | null>(null);
  const [negPrecio, setNegPrecio] = useState("");
  const [negNota, setNegNota] = useState("");
  const [autoMsgPendiente, setAutoMsgPendiente] = useState<string | undefined>(undefined);

  const flash = (texto: string, tipo: "ok" | "info" = "ok") => {
    setNotice({ tipo, texto });
    setTimeout(() => setNotice(null), 3500);
  };

  const fetchTrips = useCallback(async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/pasajero/viajes-disponibles`, { credentials: "include" });
      const data = await res.json();
      if (data.success) {
        setTrips(data.data || []);
        setPulso(true);
        setTimeout(() => setPulso(false), 600);
      }
    } catch { /* swallow */ }
  }, []);

  const fetchMisReservas = useCallback(async (userId: number) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/pasajero/reservas/${userId}`, { credentials: "include" });
      const data = await res.json();
      if (data.success) setMisReservas(data.data || []);
    } catch { /* swallow */ }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/me", { credentials: "include" });
        const data = await res.json();
        if (res.ok && data?.data?.userId) {
          const userId = Number(data.data.userId);
          const nombre = String(data.data.nombre || "Pasajero");
          const rol = String(data.data.rol || "pasajero");
          setMe({ id: userId, nombre, rol });
          setUserName(nombre);
          fetchMisReservas(userId);
        }
      } catch { /* no-op */ }
    })();
  }, [fetchMisReservas]);

  useEffect(() => {
    if (!me) return;
    fetchTrips();
    const id = setInterval(fetchTrips, 5000);
    return () => clearInterval(id);
  }, [me, fetchTrips]);

  const { data: gamif, loading: gamifLoading } = useGamificacion(me?.id ?? null);

  const esActiva = (e?: string) => ["pendiente", "confirmada"].includes(String(e || "").toLowerCase());
  const reservaDe = (viajeId: number) => misReservas.find((r) => r.id_viaje === viajeId && esActiva(r.estado_reserva)) || null;
  const visibles = trips.filter((t) => !dismissed.has(t.id_viaje));

  const handleAceptar = async (t: OracleViaje) => {
    if (!me || aceptandoId !== null) return;
    setAceptandoId(t.id_viaje);
    try {
      const res = await fetch(`${BACKEND_URL}/api/pasajero/reservas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id_viaje: t.id_viaje, id_pasajero: me.id, estado: "confirmada" }),
      });
      const data = await res.json();
      if (!data.success) {
        flash(data.message || "Error al aceptar el viaje.", "info");
      } else {
        router.push("/dashboard/pasajero/reservas?aceptado=1");
      }
    } catch {
      flash("No se pudo conectar con el servidor.", "info");
    } finally {
      setAceptandoId(null);
    }
  };

  const handleDescartar = (t: OracleViaje) => {
    setDismissed((prev) => new Set([...prev, t.id_viaje]));
  };

  // Confirmar una reserva que está en negociación (Pendiente → Confirmada).
  const handleConfirmarPendiente = async (reserva: OracleReserva) => {
    if (!me) return;
    try {
      const res = await fetch(`${BACKEND_URL}/api/pasajero/reservas/${reserva.id_reserva}/confirmar`, {
        method: "PUT",
        credentials: "include",
      });
      const data = await res.json();
      if (!data.success) { flash(data.message || "No se pudo confirmar el viaje.", "info"); return; }
      flash("¡Viaje confirmado! Cupo reservado.", "ok");
      fetchTrips();
      fetchMisReservas(me.id);
    } catch {
      flash("No se pudo conectar con el servidor.", "info");
    }
  };

  const handleNegociar = async (t: OracleViaje) => {
    if (!me || aceptandoId !== null) return;
    setAceptandoId(t.id_viaje);
    try {
      const res = await fetch(`${BACKEND_URL}/api/pasajero/reservas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id_viaje: t.id_viaje, id_pasajero: me.id, estado: "pendiente" }),
      });
      const data = await res.json();
      if (!data.success) {
        flash(data.message || "Error al negociar.", "info");
      } else {
        const precioNum = parseFloat(negPrecio) || null;
        const partes: string[] = ["Hola! Me interesa el viaje"];
        if (precioNum !== null && precioNum !== Number(t.precio)) {
          partes.push(`pero propongo $${precioNum.toLocaleString("es-CO")} en lugar de $${Number(t.precio).toLocaleString("es-CO")}`);
        }
        if (negNota.trim()) partes.push(negNota.trim());
        const autoMsg = partes.join(". ") + ". ¿Lo coordinamos?";
        const nuevaReserva: OracleReserva = {
          id_reserva: data.data.id_reserva,
          id_viaje: t.id_viaje,
          origen: t.origen,
          destino: t.destino,
          precio: t.precio,
          fecha_inicio: t.fecha_inicio,
          conductor: t.conductor,
          estado_reserva: "pendiente",
        };
        setNegociandoId(null);
        setNegPrecio("");
        setNegNota("");
        setAutoMsgPendiente(autoMsg);
        setChatReserva(nuevaReserva);
        fetchMisReservas(me.id);
      }
    } catch {
      flash("No se pudo conectar con el servidor.", "info");
    } finally {
      setAceptandoId(null);
    }
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div className={`reveal p-4 rounded-xl border text-sm font-medium ${
          notice.tipo === "ok"
            ? "bg-[rgba(16,185,129,0.10)] border-[rgba(16,185,129,0.30)] text-(--success)"
            : "bg-(--accent-600)/10 border-(--accent-500)/30 text-(--accent-400)"
        }`}>{notice.texto}</div>
      )}

      {/* Saludo */}
      <div className="reveal">
        <span className="section-eyebrow mb-2">Panel de pasajero</span>
        <h1 className="text-2xl sm:text-3xl font-bold text-(--text) m-0"
          style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.035em" }}>
          Hola, {userName}
        </h1>
        <p className="text-sm text-(--text-secondary) mt-1">
          Encuentra tu próximo viaje. Los precios son por cupo.
        </p>
      </div>

      {/* Gamificación */}
      {gamif && (
        <div className="reveal">
          <GamificationPanel data={gamif} loading={gamifLoading} compact />
        </div>
      )}

      {/* Header viajes */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Navigation className="h-5 w-5 text-(--accent-400)" />
          <h2 className="text-lg font-bold text-(--text)">Viajes disponibles</h2>
          <span className="px-2.5 py-0.5 rounded-full bg-(--accent-600)/20 text-(--accent-400) text-xs font-bold">
            {visibles.length}
          </span>
        </div>
        <div className={`flex items-center gap-1.5 text-xs text-(--text-secondary) transition-opacity duration-300 ${pulso ? "opacity-100" : "opacity-50"}`}>
          <Wifi className="h-3.5 w-3.5 text-(--success)" />
          <span>Actualizando en tiempo real</span>
        </div>
      </div>

      {/* Grid de cards */}
      {visibles.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-(--border) bg-(--bg-secondary)/50 p-16 text-center space-y-3">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-(--accent-600)/10 flex items-center justify-center">
            <MapPin className="h-8 w-8 text-(--accent-400) opacity-50" />
          </div>
          <p className="font-bold text-(--text) text-lg" style={{ fontFamily: "var(--font-display)" }}>
            No hay viajes disponibles
          </p>
          <p className="text-sm text-(--text-secondary) max-w-xs mx-auto">
            Cuando un conductor publique un viaje aparecerá aquí automáticamente.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibles.map((t) => {
            const reserva = reservaDe(t.id_viaje);
            const estadoR = String(reserva?.estado_reserva || "").toLowerCase();
            const confirmada = estadoR === "confirmada";
            const pendiente = estadoR === "pendiente";
            const cargando = aceptandoId === t.id_viaje;
            const lleno = t.cupos_disponibles <= 0;
            const negociando = negociandoId === t.id_viaje;
            const tieneCoords = t.lat_origen != null && t.lng_origen != null
                             && t.lat_destino != null && t.lng_destino != null;

            return (
              <div key={t.id_viaje}
                className={`reveal rounded-2xl bg-(--bg-secondary) border overflow-hidden flex flex-col transition-all duration-200 hover:shadow-xl hover:shadow-(--accent-600)/10 hover:-translate-y-0.5 ${
                  confirmada ? "border-(--success)/40" : (pendiente || negociando) ? "border-(--warning)/40" : "border-(--border)"
                }`}>

                {/* Banda de estado */}
                {confirmada && (
                  <div className="px-5 py-1.5 text-xs font-bold text-(--success) bg-(--success)/10 flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5" /> Ya aceptaste este viaje
                  </div>
                )}
                {pendiente && (
                  <div className="px-5 py-1.5 text-xs font-bold text-(--warning) bg-(--warning)/10 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> En negociación (pendiente)
                  </div>
                )}
                {negociando && (
                  <div className="px-5 py-1.5 text-xs font-bold text-(--warning) bg-(--warning)/10 flex items-center gap-1.5">
                    <TrendingDown className="h-3.5 w-3.5" /> Proponiendo precio…
                  </div>
                )}

                {/* Mapa de ruta */}
                {tieneCoords && (
                  <TripMapView
                    latOrigen={t.lat_origen!}
                    lngOrigen={t.lng_origen!}
                    latDestino={t.lat_destino!}
                    lngDestino={t.lng_destino!}
                    className="rounded-none border-b border-(--border)"
                    style={{ height: 175 }}
                  />
                )}

                {/* Ruta textual */}
                <div className="p-5 pb-3 flex gap-4">
                  <div className="flex flex-col items-center pt-1 shrink-0">
                    <div className="w-3 h-3 rounded-full ring-2 ring-indigo-500/40" style={{ background: "#6366F1" }} />
                    <div className="w-px flex-1 my-1.5" style={{ background: "linear-gradient(to bottom,#6366F1,#22D3EE)", minHeight: 32 }} />
                    <div className="w-3 h-3 rounded-full ring-2 ring-cyan-400/40" style={{ background: "#22D3EE" }} />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between" style={{ minHeight: 60 }}>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 mb-0.5">Origen</p>
                      <p className="text-sm font-semibold text-(--text) leading-snug">{t.origen}</p>
                    </div>
                    <div className="min-w-0 mt-2.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 mb-0.5">Destino</p>
                      <p className="text-sm font-semibold text-(--text) leading-snug">{t.destino}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right flex flex-col items-end justify-center">
                    <p className="text-2xl font-bold text-(--accent-400) leading-none">
                      ${Number(t.precio).toLocaleString("es-CO")}
                    </p>
                    <p className="text-[10px] text-(--text-secondary) mt-0.5 uppercase tracking-wide">por cupo</p>
                  </div>
                </div>

                <div className="border-t border-(--border) mx-5" />

                {/* Detalles */}
                <div className="p-5 pt-4 flex-1 space-y-3">
                  {/* Fecha + hora */}
                  <div className="flex items-center gap-4 text-sm text-(--text-secondary)">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-(--accent-400) shrink-0" />
                      {formatFecha(t.fecha_inicio)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-(--accent-400) shrink-0" />
                      {formatHora(t.fecha_inicio)}
                    </span>
                  </div>

                  {/* Conductor + vehículo */}
                  <div className="flex items-center gap-3">
                    <ConductorAvatar nombre={t.conductor} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-(--text) truncate">{t.conductor}</p>
                      {t.modelo && (
                        <p className="text-xs text-(--text-secondary) truncate">
                          {t.modelo}{t.placa && <span className="ml-1.5 px-1.5 py-0.5 rounded bg-(--bg-tertiary) border border-(--border) font-mono text-[10px] tracking-widest">{t.placa}</span>}
                        </p>
                      )}
                    </div>
                    {/* Cupos */}
                    <div className="shrink-0 text-right">
                      <div className="flex items-center gap-1 justify-end">
                        <Users className="h-3.5 w-3.5 text-(--success)" />
                        <SeatDots cupos={t.cupos_disponibles} />
                      </div>
                      <p className="text-[10px] text-(--text-secondary) mt-0.5">
                        {lleno ? <span className="text-(--danger) font-bold">Sin cupos</span> : `${t.cupos_disponibles} libre${t.cupos_disponibles !== 1 ? "s" : ""}`}
                      </p>
                    </div>
                  </div>

                  {/* Panel de negociación inline */}
                  {negociando && (
                    <div className="rounded-xl border border-(--warning)/30 bg-(--warning)/5 p-4 space-y-3">
                      <p className="text-xs font-bold text-(--warning) uppercase tracking-wider">Propuesta de precio</p>
                      <div className="space-y-2">
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-(--text-secondary) font-medium">$</span>
                          <input
                            type="number"
                            value={negPrecio}
                            onChange={e => setNegPrecio(e.target.value)}
                            placeholder={String(t.precio)}
                            min={0}
                            className="w-full pl-7 pr-3 py-2 rounded-lg border border-(--border) bg-(--bg-tertiary) text-(--text) text-sm focus:outline-none focus:border-(--warning)"
                          />
                        </div>
                        <textarea
                          value={negNota}
                          onChange={e => setNegNota(e.target.value)}
                          placeholder="Nota opcional al conductor…"
                          rows={2}
                          className="w-full px-3 py-2 rounded-lg border border-(--border) bg-(--bg-tertiary) text-(--text) text-sm resize-none focus:outline-none focus:border-(--warning)"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleNegociar(t)}
                          disabled={cargando}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
                          style={{ background: "linear-gradient(135deg,#F59E0B,#EF4444)" }}
                        >
                          {cargando
                            ? <><span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" /> Enviando…</>
                            : <><MessageCircle className="h-3.5 w-3.5" /> Enviar propuesta</>}
                        </button>
                        <button
                          onClick={() => { setNegociandoId(null); setNegPrecio(""); setNegNota(""); }}
                          className="px-3 py-2 rounded-lg text-sm border border-(--border) text-(--text-secondary) hover:bg-(--bg-tertiary) transition-all"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Acciones principales */}
                  {confirmada && reserva ? (
                    <button
                      onClick={() => { setAutoMsgPendiente(undefined); setChatReserva(reserva); }}
                      className="relative w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98]"
                      style={{ background: "var(--gradient-route)" }}
                    >
                      <MessageCircle className="h-4 w-4" /> Chatear con conductor
                      {(unread[String(reserva.id_reserva)] || 0) > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 grid place-items-center min-w-5 h-5 px-1 rounded-full bg-(--danger) text-white text-[0.65rem] font-bold ring-2 ring-(--bg-secondary)">
                          {unread[String(reserva.id_reserva)]}
                        </span>
                      )}
                    </button>
                  ) : pendiente && reserva ? (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleConfirmarPendiente(reserva)}
                        disabled={lleno}
                        className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-white text-sm font-bold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                        style={!lleno ? { background: "var(--gradient-route)" } : undefined}
                      >
                        <Check className="h-4 w-4" /> {lleno ? "Sin cupos" : "Aceptar viaje"}
                      </button>
                      <button
                        onClick={() => { setAutoMsgPendiente(undefined); setChatReserva(reserva); }}
                        className="relative inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold border border-(--warning)/50 text-(--warning) bg-(--warning)/10 transition-all hover:bg-(--warning)/20"
                      >
                        <MessageCircle className="h-4 w-4" /> Chatear
                        {(unread[String(reserva.id_reserva)] || 0) > 0 && (
                          <span className="absolute -top-1.5 -right-1.5 grid place-items-center min-w-5 h-5 px-1 rounded-full bg-(--danger) text-white text-[0.65rem] font-bold ring-2 ring-(--bg-secondary)">
                            {unread[String(reserva.id_reserva)]}
                          </span>
                        )}
                      </button>
                    </div>
                  ) : !negociando ? (
                    <div className="grid grid-cols-3 gap-2">
                      {/* Aceptar */}
                      <button
                        onClick={() => handleAceptar(t)}
                        disabled={lleno || cargando}
                        className="col-span-1 inline-flex flex-col items-center justify-center gap-1 px-2 py-2.5 rounded-xl text-xs font-bold text-white transition-all hover:scale-[1.03] active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed"
                        style={!lleno && !cargando ? { background: "var(--gradient-route)" } : undefined}
                      >
                        {cargando
                          ? <span className="inline-block h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                          : <Check className="h-4 w-4" />}
                        <span>{cargando ? "…" : lleno ? "Lleno" : "Aceptar"}</span>
                      </button>

                      {/* Negociar */}
                      <button
                        onClick={() => { setNegociandoId(t.id_viaje); setNegPrecio(String(t.precio)); setNegNota(""); }}
                        disabled={lleno || cargando}
                        className="col-span-1 inline-flex flex-col items-center justify-center gap-1 px-2 py-2.5 rounded-xl text-xs font-bold border border-(--warning)/50 text-(--warning) bg-(--warning)/10 transition-all hover:bg-(--warning)/20 hover:scale-[1.03] active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <TrendingDown className="h-4 w-4" />
                        <span>Negociar</span>
                      </button>

                      {/* Rechazar */}
                      <button
                        onClick={() => handleDescartar(t)}
                        title="No me interesa"
                        className="col-span-1 inline-flex flex-col items-center justify-center gap-1 px-2 py-2.5 rounded-xl text-xs font-bold border border-(--border) text-(--text-secondary) bg-(--bg-tertiary) hover:bg-(--danger)/10 hover:text-(--danger) hover:border-(--danger)/30 hover:scale-[1.03] active:scale-[0.97] transition-all"
                      >
                        <X className="h-4 w-4" />
                        <span>Rechazar</span>
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Chat modal */}
      <ChatModal
        open={chatReserva !== null}
        onClose={() => { setChatReserva(null); setAutoMsgPendiente(undefined); }}
        convId={chatReserva ? String(chatReserva.id_reserva) : null}
        me={me}
        otroNombre={chatReserva?.conductor || "Conductor"}
        ruta={chatReserva ? `${chatReserva.origen} → ${chatReserva.destino}` : ""}
        autoSendMessage={autoMsgPendiente}
      />
    </div>
  );
}
