import { useState, useCallback } from "react";

export interface Viaje {
  id_viaje: number;
  origen: string;
  destino: string;
  precio: number;
  cupos_total: number;
  cupos_disponibles: number;
  pasajeros_confirmados: number;
  fecha_inicio: string;
  id_estado_viaje: number;
  estado_nombre?: string;
}

export function useViajes() {
  const [viajes, setViajes] = useState<Viaje[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchViajes = useCallback(async (userId: string | number) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/conductor/viajes/${userId}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        }
      );

      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Error al cargar viajes");
      }

      const list = Array.isArray(data.data) ? data.data : [];
      // Normalizar nombres y tipos
      const mapped: Viaje[] = list.map((v: any) => ({
        id_viaje: Number(v.id_viaje),
        origen: String(v.origen || ""),
        destino: String(v.destino || ""),
        precio: Number(v.precio || 0),
        cupos_total: Number(v.cupos_total || 0),
        cupos_disponibles: Number(v.cupos_disponibles ?? 0),
        pasajeros_confirmados: Number(v.pasajeros_confirmados ?? 0),
        fecha_inicio: String(v.fecha_inicio || ""),
        id_estado_viaje: Number(v.id_estado_viaje || 1),
        estado_nombre: v.estado_nombre,
      }));
      setViajes(mapped);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Error desconocido";
      setError(errorMessage);
      console.error("Error fetching viajes:", errorMessage);
      setViajes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const createViaje = useCallback(
    async (userId: string | number, viajeData: Partial<Viaje>) => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/conductor/viajes/${userId}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(viajeData),
          }
        );

        const data = await response.json();
        if (!response.ok || !data?.success) {
          throw new Error(data?.message || "Error al crear viaje");
        }

        await fetchViajes(userId);
        return true;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Error desconocido";
        setError(errorMessage);
        console.error("Error creating viaje:", errorMessage);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [fetchViajes]
  );

  const deleteViaje = useCallback(
    async (userId: string | number, viajeId: number) => {
      const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `${BACKEND}/api/conductor/viajes/${userId}/${viajeId}`,
          {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
          }
        );
        const data = await response.json();
        if (!response.ok || !data?.success) {
          throw new Error(data?.message || "Error al eliminar viaje");
        }
        await fetchViajes(userId);
        return true;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Error desconocido";
        setError(errorMessage);
        console.error("Error deleting viaje:", errorMessage);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [fetchViajes]
  );

  return {
    viajes,
    loading,
    error,
    fetchViajes,
    createViaje,
    deleteViaje,
  };
}
