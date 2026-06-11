"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { FileText, MapPin, Calendar, DollarSign, User, X, MessageCircle, CheckCircle2 } from "lucide-react";
import ChatModal from "@/components/ChatModal";
import type { ChatMe } from "@/hooks/useChat";
import { useNotifications } from "@/context/NotificationsContext";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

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
    return new Date(f).toLocaleDateString("es-CO", { day: "2-digit", month: "short" });
  } catch {
    return f;
  }
}

function estadoBadgeClass(estado?: string) {
  const e = String(estado || "").toLowerCase();
  if (e === "confirmada") return "bg-(--success)/15 text-(--success) border-(--success)/25";
  if (e === "pendiente") return "bg-(--warning)/15 text-(--warning) border-(--warning)/30";
  if (e === "rechazada") return "bg-(--danger)/15 text-(--danger) border-(--danger)/25";
  if (e === "cancelada") return "bg-(--bg-tertiary) text-(--text-muted) border-(--border)";
  return "bg-(--accent-600)/15 text-(--accent-400) border-(--accent-500)/25";
}

function estadoLabel(estado?: string) {
  const e = String(estado || "").toLowerCase();
  if (e === "pendiente") return "En negociación";
  if (e === "confirmada") return "Aceptada";
  return estado || "Aceptada";
}

export default function MisReservasPage() {
  return (
    <Suspense>
      <MisReservasInner />
    </Suspense>
  );
}

function MisReservasInner() {
  const searchParams = useSearchParams();
  const recienAceptado = searchParams.get("aceptado") === "1";
  const [me, setMe] = useState<ChatMe | null>(null);
  const [reservas, setReservas] = useState<OracleReserva[]>([]);
  const [chatReserva, setChatReserva] = useState<OracleReserva | null>(null);
  const { unread } = useNotifications();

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

          // Cargar reservas desde Oracle
          const rRes = await fetch(`${BACKEND_URL}/api/pasajero/reservas/${userId}`, { credentials: "include" });
          const rData = await rRes.json();
          if (rData.success) setReservas(rData.data || []);
        }
      } catch { /* no-op */ }
    })();
  }, []);

  const handleCancelar = async (reservaId: number) => {
    try {
      await fetch(`${BACKEND_URL}/api/pasajero/reservas/${reservaId}/cancelar`, {
        method: "PUT",
        credentials: "include",
      });
      setReservas((prev) => prev.filter((r) => r.id_reserva !== reservaId));
    } catch { /* swallow */ }
  };

  // Confirmar una reserva en negociación (Pendiente → Confirmada).
  const handleConfirmar = async (reservaId: number) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/pasajero/reservas/${reservaId}/confirmar`, {
        method: "PUT",
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        setReservas((prev) => prev.map((r) => (r.id_reserva === reservaId ? { ...r, estado_reserva: "confirmada" } : r)));
      } else {
        alert(data.message || "No se pudo confirmar el viaje.");
      }
    } catch { /* swallow */ }
  };

  const stats = useMemo(() => ({ total: reservas.length }), [reservas]);

  return (
    <div className="space-y-8 reveal">
      {recienAceptado && (
        <div className="flex items-center gap-3 p-4 rounded-xl border border-[rgba(16,185,129,0.35)] bg-[rgba(16,185,129,0.10)] text-(--success)">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold text-sm">¡Viaje aceptado exitosamente!</p>
            <p className="text-xs opacity-80 mt-0.5">Ya puedes chatear con el conductor desde esta página.</p>
          </div>
        </div>
      )}

      <div className="space-y-1">
        <p className="section-eyebrow">Mis viajes</p>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }} className="text-3xl font-bold text-(--text)">
          Reservas
        </h1>
        <p className="text-sm text-(--text-secondary)">Viajes que has aceptado. Desde aquí puedes chatear con tu conductor.</p>
      </div>

      {/* Stat */}
      <div className="card-interactive rounded-2xl bg-(--bg-secondary) border border-(--border) p-5 flex items-center gap-4 w-fit">
        <div className="p-3 rounded-xl bg-(--accent-600)/15 shrink-0"><FileText className="h-5 w-5 text-(--accent-400)" /></div>
        <div>
          <p className="text-xs text-(--text-secondary) uppercase tracking-wider font-semibold">Reservas activas</p>
          <p className="stat-number text-2xl font-bold text-(--text)">{stats.total}</p>
        </div>
      </div>

      {reservas.length > 0 ? (
        <div className="space-y-3">
          {reservas.map((r) => (
            <div key={r.id_reserva} className="card-interactive rounded-2xl border border-(--border) bg-(--bg-secondary) p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <div className="p-1.5 rounded-lg bg-(--accent-600)/20"><User className="h-3.5 w-3.5 text-(--accent-400)" /></div>
                    <p className="font-semibold text-(--text)">{r.conductor}</p>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${estadoBadgeClass(r.estado_reserva)}`}>
                      {estadoLabel(r.estado_reserva)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 text-xs text-(--text-secondary)">
                    <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-(--accent-400)" /> {r.origen} → {r.destino}</span>
                    <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-(--accent-400)" /> {formatFecha(r.fecha_inicio)}</span>
                    <span className="flex items-center gap-1.5 font-bold text-(--accent-400)"><DollarSign className="h-3.5 w-3.5" /> ${Number(r.precio).toLocaleString("es-CO")}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  {String(r.estado_reserva || "").toLowerCase() === "pendiente" && (
                    <button
                      onClick={() => handleConfirmar(r.id_reserva)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-white text-xs font-bold transition-transform hover:scale-105"
                      style={{ background: "var(--gradient-route)" }}
                    >
                      <CheckCircle2 className="h-4 w-4" /> Aceptar viaje
                    </button>
                  )}
                  <button
                    onClick={() => setChatReserva(r)}
                    className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-white text-xs font-semibold transition-transform hover:scale-105"
                    style={{ background: "var(--gradient-route)" }}
                  >
                    <MessageCircle className="h-4 w-4" /> Chat
                    {(unread[String(r.id_reserva)] || 0) > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 grid place-items-center min-w-5 h-5 px-1 rounded-full bg-(--danger) text-white text-[0.65rem] font-bold ring-2 ring-(--bg-secondary)">
                        {unread[String(r.id_reserva)]}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => handleCancelar(r.id_reserva)}
                    title="Cancelar reserva"
                    className="p-2 rounded-lg bg-(--danger)/10 text-(--danger) hover:bg-(--danger)/20 transition-all"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-(--border) bg-(--bg-secondary)/50 p-16 text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-(--accent-600)/10 flex items-center justify-center">
            <FileText className="h-7 w-7 text-(--accent-400) opacity-60" />
          </div>
          <p style={{ fontFamily: "var(--font-display)" }} className="text-(--text) font-bold text-lg">No tienes reservas aún</p>
          <p className="text-sm text-(--text-secondary) max-w-xs mx-auto">Acepta un viaje desde <strong>Buscar</strong> para verlo aquí y chatear con el conductor.</p>
        </div>
      )}

      {/* Chat modal — convId = id_reserva Oracle (llave de sala Socket.io) */}
      <ChatModal
        open={chatReserva !== null}
        onClose={() => setChatReserva(null)}
        convId={chatReserva ? String(chatReserva.id_reserva) : null}
        me={me}
        otroNombre={chatReserva?.conductor || "Conductor"}
        ruta={chatReserva ? `${chatReserva.origen} → ${chatReserva.destino}` : ""}
      />
    </div>
  );
}
