"use client";

import { useCallback, useEffect, useState } from "react";

export interface Logro {
  codigo: string;
  nombre: string;
  descripcion: string;
  icono: string;
  puntos: number;
  desbloqueado: boolean;
  fecha: string | null;
}

export interface Gamificacion {
  puntos: number;
  nivel: number;
  avatar: string;
  totalViajes: number;
  rating: number;
  proximoNivel: { meta: number; faltan: number; progreso: number };
  logros: Logro[];
  desbloqueados: number;
  totalLogros: number;
}

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

/**
 * Carga el estado de gamificación del usuario desde el backend.
 * El backend evalúa y persiste los logros en cada llamada.
 */
export function useGamificacion(userId?: number | null) {
  const [data, setData] = useState<Gamificacion | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGamificacion = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BACKEND}/api/gamificacion/${id}`, {
        credentials: "include",
      });
      const json = await res.json();
      if (res.ok && json?.success && json?.data) {
        setData(json.data as Gamificacion);
      } else {
        setError(json?.message || "No se pudo cargar la gamificación");
      }
    } catch (err) {
      console.error("Error loading gamificación:", err);
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (userId) fetchGamificacion(userId);
  }, [userId, fetchGamificacion]);

  return { data, loading, error, refetch: fetchGamificacion };
}
