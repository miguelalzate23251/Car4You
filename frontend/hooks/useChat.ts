"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

export interface ChatMe {
  id: number;
  nombre: string;
  rol: string;
}

export interface ChatMessage {
  id: string;
  convId: string;
  fromId: number;
  fromName: string;
  fromRole: string;
  text: string;
  ts: number;
}

export function useChat(
  convId: string | null,
  me: ChatMe | null,
  _meta?: { otroNombre: string; ruta: string }
) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!convId || !me) {
      setMessages([]);
      return;
    }

    const socket = io(BACKEND, { withCredentials: true });
    socketRef.current = socket;

    socket.emit("join", convId);

    socket.on("history", (history: Omit<ChatMessage, "convId">[]) => {
      setMessages(history.map((m) => ({ ...m, convId: convId! })));
    });

    socket.on("message", (msg: Omit<ChatMessage, "convId">) => {
      setMessages((prev) => [...prev, { ...msg, convId: convId! }]);
    });

    return () => {
      socket.emit("leave", convId);
      socket.disconnect();
      socketRef.current = null;
      setMessages([]);
    };
  }, [convId, me]);

  const send = useCallback(
    (text: string) => {
      const clean = text.trim();
      if (!clean || !convId || !me || !socketRef.current) return;
      socketRef.current.emit("message", {
        reservaId: convId,
        fromId: me.id,
        fromName: me.nombre,
        fromRole: me.rol,
        text: clean,
      });
    },
    [convId, me]
  );

  return { messages, send };
}
