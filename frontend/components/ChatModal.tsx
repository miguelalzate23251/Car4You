"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, Send, MessageCircle } from "lucide-react";
import { useChat, type ChatMe } from "@/hooks/useChat";
import { useNotifications } from "@/context/NotificationsContext";

interface Props {
  open: boolean;
  onClose: () => void;
  convId: string | null;
  me: ChatMe | null;
  /** Nombre de la otra persona (conductor o pasajero) */
  otroNombre: string;
  /** Ruta del viaje, ej. "Medellín → Bogotá" */
  ruta?: string;
  /** Mensaje que se envía automáticamente al abrir el chat (para negociaciones) */
  autoSendMessage?: string;
}

function horaCorta(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export default function ChatModal({ open, onClose, convId, me, otroNombre, ruta, autoSendMessage }: Props) {
  const { messages, send } = useChat(convId, me, { otroNombre, ruta: ruta || "" });
  const { setActiveConv } = useNotifications();
  const [text, setText] = useState("");
  const [mounted, setMounted] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const autoSentRef = useRef(false);

  // El modal se renderiza vía portal a <body> para escapar de cualquier contexto
  // de apilamiento de la página (p.ej. el transform que deja la animación .reveal),
  // que de lo contrario lo dejaba por DEBAJO de la barra de navegación.
  useEffect(() => setMounted(true), []);

  // Mientras el chat está abierto, márcalo como conversación activa: sus mensajes
  // se marcan como leídos y no generan toast/badge. Al cerrar, se libera.
  useEffect(() => {
    if (open && convId) {
      setActiveConv(convId);
      return () => setActiveConv(null);
    }
  }, [open, convId, setActiveConv]);

  // Auto-enviar mensaje de negociación al abrir el chat
  useEffect(() => {
    if (!open || !autoSendMessage) return;
    autoSentRef.current = false;
  }, [open, autoSendMessage]);

  useEffect(() => {
    if (!open || !autoSendMessage || autoSentRef.current) return;
    const timer = setTimeout(() => {
      if (!autoSentRef.current) {
        send(autoSendMessage);
        autoSentRef.current = true;
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [open, autoSendMessage, send]);

  // Autoscroll al último mensaje
  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  // Cerrar con Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    send(text);
    setText("");
  };

  const inicial = (otroNombre || "?").charAt(0).toUpperCase();

  const modal = (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      {/* panel */}
      <div className="relative w-full sm:max-w-md h-[80vh] sm:h-[600px] flex flex-col bg-(--bg-secondary) border border-(--border-light) rounded-t-2xl sm:rounded-2xl shadow-2xl ring-1 ring-black/20 animate-slide-up overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-(--border)" style={{ background: "var(--gradient-route)" }}>
          <div className="grid place-items-center h-10 w-10 rounded-full bg-white/20 border border-white/30 text-white font-bold shrink-0">
            {inicial}
          </div>
          <div className="flex-1 min-w-0 text-white">
            <p className="font-bold leading-tight m-0 truncate">{otroNombre}</p>
            {ruta && <p className="text-xs text-white/80 m-0 truncate">{ruta}</p>}
          </div>
          <button onClick={onClose} className="grid place-items-center h-9 w-9 rounded-lg text-white/90 hover:bg-white/15 transition-colors" aria-label="Cerrar chat">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mensajes */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-(--bg)">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-(--text-secondary) gap-2 px-6">
              <MessageCircle className="h-10 w-10 text-(--accent-400) opacity-60" />
              <p className="text-sm font-semibold m-0 text-(--text)">Aún no hay mensajes</p>
              <p className="text-xs m-0 text-(--text-muted)">¡Escribe el primero para coordinar el viaje!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const mine = me?.id === msg.fromId;
              return (
                <div key={msg.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] px-3.5 py-2.5 text-sm shadow-sm ${
                      mine
                        ? "text-white rounded-2xl rounded-br-md"
                        : "bg-(--bg-elevated) border border-(--border-light) text-(--text) rounded-2xl rounded-bl-md"
                    }`}
                    style={mine ? { background: "var(--gradient-route)" } : undefined}
                  >
                    <p className="m-0 leading-snug whitespace-pre-wrap wrap-break-word">{msg.text}</p>
                    <p className={`text-[0.65rem] mt-1 m-0 text-right ${mine ? "text-white/75" : "text-(--text-muted)"}`}>{horaCorta(msg.ts)}</p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="flex items-center gap-2 p-3 border-t border-(--border) bg-(--bg-secondary)">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Escribe un mensaje..."
            className="flex-1 px-4 py-2.5 rounded-full border border-(--border) bg-(--bg-tertiary) text-(--text) placeholder-(--text-subtle) focus:outline-none focus:border-(--accent-500) focus:shadow-(--ring-accent)"
            autoFocus
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="grid place-items-center h-11 w-11 rounded-full text-white shrink-0 disabled:opacity-40 transition-transform hover:scale-105 active:scale-95"
            style={{ background: "var(--gradient-route)" }}
            aria-label="Enviar mensaje"
          >
            <Send className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
