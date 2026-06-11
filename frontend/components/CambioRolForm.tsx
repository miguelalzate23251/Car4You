/**
 * 🚗 Componente: Formulario de Cambio de Rol (Pasajero → Conductor)
 *
 * Diseño moderno y atractivo
 */

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, AlertCircle } from "lucide-react";

interface Vehicle {
  id_vehiculo: number;
  marca: string;
  modelo: string;
  placa: string;
  anio: number;
  capacidad: number;
  color?: string;
  tipo_vehiculo?: string;
}

interface CambioRolFormProps {
  userId: number;
  currentVehicles?: Vehicle[];
  onSuccess?: () => void;
}

export default function CambioRolForm({
  userId,
  currentVehicles = [],
  onSuccess,
}: CambioRolFormProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [vehiculos, setVehiculos] = useState<Vehicle[]>(currentVehicles);
  const [cargandoVehiculos, setCargandoVehiculos] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(
    currentVehicles.length > 0 ? currentVehicles[0].id_vehiculo : null
  );
  const [numeroLicencia, setNumeroLicencia] = useState("");
  const [motivo, setMotivo] = useState("");

  // Cargar vehículos existentes del usuario
  useEffect(() => {
    const cargarVehiculos = async () => {
      if (currentVehicles.length === 0) {
        setCargandoVehiculos(true);
        try {
          const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
          const res = await fetch(`${backendUrl}/api/usuarios/${userId}/vehiculos`, {
            credentials: "include",
          });
          const data = await res.json();

          // Acepta { data: [...] } (nuevo) o { vehiculos: [...] } (legacy)
          const list = data?.data || data?.vehiculos || [];
          if (Array.isArray(list) && list.length > 0) {
            setVehiculos(list);
            setSelectedVehicleId(list[0].id_vehiculo);
          }
        } catch (err) {
          console.error("Error loading vehiculos:", err);
        } finally {
          setCargandoVehiculos(false);
        }
      }
    };

    cargarVehiculos();
  }, [userId, currentVehicles.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!selectedVehicleId) {
        throw new Error("Debes seleccionar un vehículo. Primero ve a 'Mis Vehículos' para crear uno.");
      }

      // Construir motivo combinando vehículo, licencia y texto libre
      const vehiculoSel = vehiculos.find((v) => v.id_vehiculo === selectedVehicleId);
      const partes: string[] = [];
      if (vehiculoSel) {
        partes.push(
          `Vehículo: ${vehiculoSel.marca} ${vehiculoSel.modelo} (placa ${vehiculoSel.placa}, ${vehiculoSel.capacidad} pasajeros)`
        );
      }
      if (numeroLicencia.trim()) {
        partes.push(`Licencia: ${numeroLicencia.trim()}`);
      }
      if (motivo.trim()) {
        partes.push(motivo.trim());
      }
      const motivoFinal = partes.join(" — ");

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
      const response = await fetch(`${backendUrl}/api/cambio-rol/solicitar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ rol_nuevo: "conductor" }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Error al enviar solicitud");
      }

      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
        router.refresh();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-900/20 to-emerald-900/20 border border-green-500/30 p-8">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 opacity-10">
          <CheckCircle className="h-32 w-32 text-green-500" />
        </div>
        <div className="relative space-y-3">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-8 w-8 text-green-500 flex-shrink-0" />
            <h3 className="text-xl font-bold text-green-400">
              ¡Solicitud Enviada!
            </h3>
          </div>
          <p className="text-green-300/80 ml-11">
            Tu solicitud ha sido enviada a los administradores. Te notificaremos
            por email cuando sea revisada.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {error && (
        <div className="mb-6 relative overflow-hidden rounded-xl bg-red-900/20 border border-red-500/30 p-4">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 opacity-10">
            <AlertCircle className="h-20 w-20 text-red-500" />
          </div>
          <div className="relative flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Paso 1: Vehículo */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white font-bold">
              1
            </div>
            <h3 className="text-lg font-bold text-(--text)">
              Selecciona un Vehículo
            </h3>
            <span className="text-red-500">*</span>
          </div>

          <div className="ml-13 pl-4 border-l-2 border-(--border)">
            <div className="p-4 rounded-xl bg-(--bg-secondary) border border-(--border)">
              {cargandoVehiculos ? (
                <div className="text-center py-4">
                  <div className="inline-block animate-spin h-6 w-6 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                  <p className="text-(--text-secondary) text-sm mt-2">Cargando vehículos...</p>
                </div>
              ) : vehiculos.length > 0 ? (
                <select
                  value={selectedVehicleId || ""}
                  onChange={(e) =>
                    setSelectedVehicleId(parseInt(e.target.value))
                  }
                  className="w-full px-4 py-3 rounded-lg bg-(--bg) border border-(--border) text-(--text) focus:ring-2 focus:ring-(--accent-500) outline-none"
                >
                  <option value="">Seleccionar vehículo...</option>
                  {vehiculos.map((v) => (
                    <option key={v.id_vehiculo} value={v.id_vehiculo}>
                      {v.marca} {v.modelo} ({v.placa}) - {v.capacidad} pasajeros
                    </option>
                  ))}
                </select>
              ) : (
                <div className="flex items-center gap-2 text-yellow-400 text-sm">
                  <AlertCircle className="h-4 w-4" />
                  <p>No tienes vehículos registrados. Crea uno nuevo en la pestaña &quot;Mis Vehículos&quot;.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Paso 2: Licencia */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 text-white font-bold">
              2
            </div>
            <h3 className="text-lg font-bold text-(--text)">
              Número de Licencia
            </h3>
            <span className="text-xs text-(--text-secondary)">(Opcional)</span>
          </div>

          <input
            type="text"
            placeholder="Ej: 12345-ABC"
            value={numeroLicencia}
            onChange={(e) => setNumeroLicencia(e.target.value)}
            className="w-full ml-13 px-4 py-3 rounded-xl bg-(--bg) border border-(--border) text-(--text) placeholder-(--text-secondary)/50 focus:ring-2 focus:ring-(--accent-500) outline-none transition"
          />
        </div>

        {/* Paso 3: Motivo */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 text-white font-bold">
              3
            </div>
            <h3 className="text-lg font-bold text-(--text)">
              Motivo
            </h3>
            <span className="text-xs text-(--text-secondary)">(Opcional)</span>
          </div>

          <div className="ml-13">
            <textarea
              placeholder="Cuéntanos por qué quieres ser conductor (experiencia, disponibilidad, etc.)"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-xl bg-(--bg) border border-(--border) text-(--text) placeholder-(--text-secondary)/50 focus:ring-2 focus:ring-(--accent-500) outline-none transition resize-none"
            />
          </div>
        </div>

        {/* Botones */}
        <div className="flex gap-3 pt-6 ml-13">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-(--accent-600) to-(--accent-700) hover:from-(--accent-700) hover:to-(--accent-800) disabled:from-gray-600 disabled:to-gray-600 text-white font-bold py-3 px-6 rounded-xl transition transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
          >
            <CheckCircle className="h-5 w-5" />
            {loading ? "Enviando..." : "Enviar Solicitud"}
          </button>
          <button
            type="button"
            onClick={() => {
              setNumeroLicencia("");
              setMotivo("");
            }}
            className="px-6 py-3 rounded-xl border border-(--border) text-(--text-secondary) hover:bg-(--bg-secondary) font-medium transition"
          >
            Limpiar
          </button>
        </div>

        <p className="text-xs text-(--text-secondary) ml-13">
          * Campo requerido. Tu solicitud será revisada por los administradores
          en un plazo de 24-48 horas.
        </p>
      </form>
    </div>
  );
}
