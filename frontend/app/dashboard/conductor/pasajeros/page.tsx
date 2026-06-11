"use client";

import { useState, useEffect, useCallback } from "react";
import { Users, MapPin, Calendar, User, MessageCircle, DollarSign } from "lucide-react";
import ChatModal from "@/components/ChatModal";
import type { ChatMe } from "@/hooks/useChat";
import { useNotifications } from "@/context/NotificationsContext";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

interface OracleReserva {
  ID_RESERVA: number;
  ID_VIAJE: number;
  ORIGEN: string;
  DESTINO: string;
  FECHA_INICIO: string;
  PRECIO?: number;
  PASAJERO: string;
  TELEFONO?: string;
  ESTADO: string;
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
  if (e === "pendiente") return "Negociando";
  if (e === "confirmada") return "Confirmada";
  return estado || "—";
}

export default function PasajerosConductorPage() {
  const [me, setMe] = useState<ChatMe | null>(null);
  const [reservas, setReservas] = useState<OracleReserva[]>([]);
  const [chatReserva, setChatReserva] = useState<OracleReserva | null>(null);
  const { lastNotify, unread } = useNotifications();

  const fetchReservas = useCallback(async (userId: number) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/conductor/reservas/${userId}`, { credentials: "include" });
      const data = await res.json();
      if (data.success) setReservas(data.data || []);
    } catch { /* swallow */ }
  }, []);

  // Cuando llega una notificación (nueva negociación/mensaje), refresca la lista
  // para que el pasajero recién llegado aparezca sin recargar.
  useEffect(() => {
    if (me && lastNotify) fetchReservas(me.id);
  }, [lastNotify, me, fetchReservas]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/me", { credentials: "include" });
        const data = await res.json();
        if (res.ok && data?.data?.userId) {
          const userId = Number(data.data.userId);
          setMe({ id: userId, nombre: String(data.data.nombre || "Conductor"), rol: String(data.data.rol || "conductor") });
          fetchReservas(userId);
        }
      } catch { /* no-op */ }
    })();
  }, [fetchReservas]);

  return (
    <div className="space-y-8 reveal">
      <div className="space-y-1">
        <p className="section-eyebrow">Comunidad</p>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }} className="text-3xl font-bold text-(--text)">
          Mis Pasajeros
        </h1>
        <p className="text-sm text-(--text-secondary)">Pasajeros que aceptaron tus viajes. Haz clic en Chat para comunicarte.</p>
      </div>

      {/* Stat */}
      <div className="card-interactive rounded-2xl bg-(--bg-secondary) border border-(--border) p-5 flex items-center gap-4 w-fit">
        <div className="p-3 rounded-xl bg-(--accent-600)/15 shrink-0"><Users className="h-5 w-5 text-(--accent-400)" /></div>
        <div>
          <p className="text-xs text-(--text-secondary) uppercase tracking-wider font-semibold">Pasajeros</p>
          <p className="stat-number text-2xl font-bold text-(--text)">{reservas.length}</p>
        </div>
      </div>

      {/* Reservas */}
      {reservas.length > 0 ? (
        <div className="space-y-3">
          {reservas.map((r) => (
            <div key={r.ID_RESERVA} className="card-interactive rounded-2xl bg-(--bg-secondary) border border-(--border) p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="p-1.5 rounded-lg bg-(--accent-600)/20 shrink-0"><User className="h-3.5 w-3.5 text-(--accent-400)" /></div>
                    <p className="font-semibold text-(--text)">{r.PASAJERO}</p>
                    {r.TELEFONO && (
                      <span className="text-xs text-(--text-secondary) bg-(--bg-tertiary) px-2 py-0.5 rounded-full">{r.TELEFONO}</span>
                    )}
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${estadoBadgeClass(r.ESTADO)}`}>
                      {estadoLabel(r.ESTADO)}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-(--text-secondary) flex-wrap">
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3 text-(--accent-400)" />{r.ORIGEN} → {r.DESTINO}</span>
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{formatFecha(r.FECHA_INICIO)}</span>
                    {r.PRECIO != null && (
                      <span className="flex items-center gap-1 font-bold text-(--accent-400)"><DollarSign className="h-3 w-3" />${Number(r.PRECIO).toLocaleString("es-CO")}</span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setChatReserva(r)}
                  className="relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-white text-xs font-semibold shrink-0 transition-transform hover:scale-105"
                  style={{ background: "var(--gradient-route)" }}
                >
                  <MessageCircle className="h-4 w-4" /> Chat
                  {(unread[String(r.ID_RESERVA)] || 0) > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 grid place-items-center min-w-5 h-5 px-1 rounded-full bg-(--danger) text-white text-[0.65rem] font-bold ring-2 ring-(--bg-secondary)">
                      {unread[String(r.ID_RESERVA)]}
                    </span>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-(--border) bg-(--bg-secondary)/50 p-12 text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-(--accent-600)/10 flex items-center justify-center">
            <Users className="h-7 w-7 text-(--accent-400) opacity-60" />
          </div>
          <p style={{ fontFamily: "var(--font-display)" }} className="text-(--text) font-bold text-lg">Sin pasajeros aún</p>
          <p className="text-sm text-(--text-secondary) max-w-xs mx-auto">Cuando un pasajero acepte uno de tus viajes aparecerá aquí.</p>
        </div>
      )}

      {/* Chat modal — convId = ID_RESERVA Oracle (llave de sala Socket.io) */}
      <ChatModal
        open={chatReserva !== null}
        onClose={() => setChatReserva(null)}
        convId={chatReserva ? String(chatReserva.ID_RESERVA) : null}
        me={me}
        otroNombre={chatReserva?.PASAJERO || "Pasajero"}
        ruta={chatReserva ? `${chatReserva.ORIGEN} → ${chatReserva.DESTINO}` : ""}
      />
    </div>
  );
}
