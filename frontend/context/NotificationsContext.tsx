"use client";

/**
 * Capa de notificaciones de chat en tiempo real.
 *
 * Abre UNA conexión Socket.io por usuario (sala `user:<id>` en el backend) y
 * escucha el evento `notify`, que el servidor emite al destinatario de cada
 * mensaje aunque no tenga ese chat abierto. Mantiene un contador de mensajes
 * sin leer por conversación (persistido en localStorage) y muestra un toast.
 *
 * Lo consumen: HeaderDashboard (badge), ChatModal (markRead/activeConv) y las
 * páginas de Pasajeros/Reservas (auto-refresh vía `lastNotify`).
 */

import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useRef,
  useState,
} from "react";
import { io, Socket } from "socket.io-client";
import { MessageCircle, X } from "lucide-react";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

interface NotifyPayload {
  reservaId: string;
  fromId: number;
  fromName: string;
  fromRole: string;
  text: string;
  ts: number;
}

interface Toast {
  id: string;
  reservaId: string;
  fromName: string;
  text: string;
}

interface NotificationsValue {
  /** Mensajes sin leer por conversación (convId = id_reserva). */
  unread: Record<string, number>;
  /** Total de mensajes sin leer (todas las conversaciones). */
  totalUnread: number;
  /** Marca una conversación como leída (pone su contador en 0). */
  markRead: (convId: string) => void;
  /** Conversación abierta actualmente; sus mensajes no generan toast ni badge. */
  setActiveConv: (convId: string | null) => void;
  /** Cambia cada vez que llega un `notify`; útil para refrescar listas. */
  lastNotify: { reservaId: string; ts: number } | null;
}

const NotificationsContext = createContext<NotificationsValue>({
  unread: {},
  totalUnread: 0,
  markRead: () => {},
  setActiveConv: () => {},
  lastNotify: null,
});

export function useNotifications() {
  return useContext(NotificationsContext);
}

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<number | null>(null);
  const [unread, setUnread] = useState<Record<string, number>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [lastNotify, setLastNotify] = useState<{ reservaId: string; ts: number } | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const activeConvRef = useRef<string | null>(null);
  const storageKey = userId ? `c4y_unread_${userId}` : null;

  // 1) Resolver el usuario actual.
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/me", { credentials: "include" });
        const data = await res.json();
        if (res.ok && data?.data?.userId) setUserId(Number(data.data.userId));
      } catch { /* sin sesión: no notificamos */ }
    })();
  }, []);

  // 2) Cargar contadores persistidos para este usuario.
  useEffect(() => {
    if (!storageKey) return;
    try {
      const raw = localStorage.getItem(storageKey);
      setUnread(raw ? JSON.parse(raw) : {});
    } catch { setUnread({}); }
  }, [storageKey]);

  // 3) Persistir contadores cuando cambian.
  useEffect(() => {
    if (!storageKey) return;
    try { localStorage.setItem(storageKey, JSON.stringify(unread)); } catch { /* no-op */ }
  }, [storageKey, unread]);

  // 4) Conexión global + escucha de `notify`.
  useEffect(() => {
    if (!userId) return;
    const socket = io(BACKEND, { withCredentials: true });
    socketRef.current = socket;

    const doRegister = () => socket.emit("register", userId);
    socket.on("connect", doRegister);
    doRegister();

    socket.on("notify", (n: NotifyPayload) => {
      // Si estás viendo justo esa conversación, no molestar.
      if (activeConvRef.current && String(n.reservaId) === activeConvRef.current) return;

      setUnread((prev) => ({ ...prev, [n.reservaId]: (prev[n.reservaId] || 0) + 1 }));
      setLastNotify({ reservaId: String(n.reservaId), ts: n.ts });

      const toast: Toast = {
        id: `${n.ts}-${Math.random().toString(36).slice(2, 6)}`,
        reservaId: String(n.reservaId),
        fromName: n.fromName,
        text: n.text,
      };
      setToasts((prev) => [...prev, toast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, 5000);
    });

    return () => {
      socket.off("notify");
      socket.off("connect", doRegister);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [userId]);

  const markRead = useCallback((convId: string) => {
    setUnread((prev) => {
      if (!prev[convId]) return prev;
      return { ...prev, [convId]: 0 };
    });
  }, []);

  const setActiveConv = useCallback((convId: string | null) => {
    activeConvRef.current = convId;
    if (convId) markRead(convId);
  }, [markRead]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const totalUnread = Object.values(unread).reduce((a, b) => a + (b || 0), 0);

  return (
    <NotificationsContext.Provider value={{ unread, totalUnread, markRead, setActiveConv, lastNotify }}>
      {children}

      {/* Pila de toasts (arriba a la derecha) */}
      <div className="fixed top-4 right-4 z-[80] flex flex-col gap-2 w-[min(92vw,360px)] pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto rounded-xl border border-(--border) bg-(--bg-secondary) shadow-2xl overflow-hidden animate-slide-up"
          >
            <div className="flex items-start gap-3 p-3.5">
              <div
                className="grid place-items-center h-9 w-9 rounded-full text-white shrink-0"
                style={{ background: "var(--gradient-route)" }}
              >
                <MessageCircle className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-(--text) m-0 truncate">{t.fromName}</p>
                <p className="text-xs text-(--text-secondary) m-0 mt-0.5 line-clamp-2 break-words">{t.text}</p>
              </div>
              <button
                onClick={() => dismissToast(t.id)}
                className="grid place-items-center h-7 w-7 rounded-lg text-(--text-secondary) hover:text-(--text) hover:bg-(--bg-tertiary) transition-colors shrink-0"
                aria-label="Cerrar notificación"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </NotificationsContext.Provider>
  );
}
