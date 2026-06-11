import { useState, useEffect, useCallback } from "react";

export interface Vehiculo {
  id_vehiculo: number;
  id_conductor: number;
  placa: string;
  modelo: string;
  anio: number;
  color: string;
  capacidad: number;
  activo: number;
  created_at: string;
  updated_at: string;
  marca: string;
  id_marca: number;
}

interface UseVehiculosReturn {
  vehiculos: Vehiculo[];
  loading: boolean;
  error: string | null;
  fetchVehiculos: (usuarioId: string | number) => Promise<void>;
  createVehiculo: (usuarioId: string | number, data: Omit<Vehiculo, 'id_vehiculo'>) => Promise<Vehiculo>;
  updateVehiculo: (usuarioId: string | number, vehiculoId: number, data: Partial<Vehiculo>) => Promise<void>;
  deleteVehiculo: (usuarioId: string | number, vehiculoId: number) => Promise<void>;
}

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

export function useVehiculos(): UseVehiculosReturn {
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVehiculos = useCallback(async (usuarioId: string | number) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/conductor/vehiculos/${usuarioId}`, {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Error al cargar vehículos");
      }

      const data = await response.json();
      setVehiculos(data.data);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Error desconocido";
      setError(errorMsg);
      console.error("Error fetching vehiculos:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createVehiculo = useCallback(async (usuarioId: string | number, vehiculoData: Omit<Vehiculo, 'id_vehiculo'>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/conductor/vehiculos/${usuarioId}`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(vehiculoData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al crear vehículo");
      }

      const data = await response.json();
      const newVehiculo = data.data;
      setVehiculos((prev) => [...prev, newVehiculo]);
      return newVehiculo;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Error desconocido";
      setError(errorMsg);
      console.error("Error creating vehiculo:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateVehiculo = useCallback(async (usuarioId: string | number, vehiculoId: number, updateData: Partial<Vehiculo>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/conductor/vehiculos/${usuarioId}/${vehiculoId}`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error("Error al actualizar vehículo");
      }

      setVehiculos((prev) =>
        prev.map((v) =>
          v.id_vehiculo === vehiculoId ? { ...v, ...updateData } : v
        )
      );
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Error desconocido";
      setError(errorMsg);
      console.error("Error updating vehiculo:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteVehiculo = useCallback(async (usuarioId: string | number, vehiculoId: number) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/conductor/vehiculos/${usuarioId}/${vehiculoId}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Error al eliminar vehículo");
      }

      setVehiculos((prev) => prev.filter((v) => v.id_vehiculo !== vehiculoId));
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Error desconocido";
      setError(errorMsg);
      console.error("Error deleting vehiculo:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    vehiculos,
    loading,
    error,
    fetchVehiculos,
    createVehiculo,
    updateVehiculo,
    deleteVehiculo,
  };
}
