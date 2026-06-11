import { useState, useCallback } from "react";

interface Conductor {
  id_usuario: number;
  nombre: string;
  correo: string;
  telefono: string | null;
  calificacion_promedio: number;
  total_viajes?: number;
  pasajeros_transportados?: number;
  fecha_registro?: string;
}

export function useConductor() {
  const [conductor, setConductor] = useState<Conductor | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchConductor = useCallback(async (userId: string | number) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/conductor/perfil/${userId}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        }
      );

      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Error al cargar perfil del conductor");
      }

      // Aseguramos campos numéricos por si llegan como string desde Oracle
      const c = data.data || {};
      setConductor({
        id_usuario: Number(c.id_usuario),
        nombre: String(c.nombre || ""),
        correo: String(c.correo || ""),
        telefono: c.telefono ?? null,
        calificacion_promedio: Number(c.calificacion_promedio || 0),
        total_viajes: Number(c.total_viajes || 0),
        pasajeros_transportados: Number(c.pasajeros_transportados || 0),
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Error desconocido";
      setError(errorMessage);
      console.error("Error fetching conductor:", errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateConductor = useCallback(
    async (userId: string | number, updates: Partial<Conductor>) => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/conductor/perfil/${userId}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(updates),
          }
        );

        const data = await response.json();
        if (!response.ok || !data?.success) {
          throw new Error(data?.message || "Error al actualizar perfil");
        }

        // Refetch para tener datos frescos
        await fetchConductor(userId);
        return true;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Error desconocido";
        setError(errorMessage);
        console.error("Error updating conductor:", errorMessage);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [fetchConductor]
  );

  return {
    conductor,
    loading,
    error,
    fetchConductor,
    updateConductor,
  };
}
