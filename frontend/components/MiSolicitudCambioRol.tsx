/**
 * Componente: Mi Solicitud de Cambio de Rol
 * Muestra el estado actual de la solicitud del usuario.
 * Permite cancelar si aún está pendiente.
 */

"use client";

import { useEffect, useState } from "react";

interface Solicitud {
  id_solicitud: number;
  estado: string; // pendiente | aprobada | rechazada | cancelada
  fecha_solicitud: string;
  fecha_resolucion?: string | null;
  motivo?: string | null;
  motivo_rechazo?: string | null;
}

interface MiSolicitudCambioRolProps {
  userId: number;
}

function normalizeEstado(s: string): "pendiente" | "aprobada" | "rechazada" | "cancelada" {
  const x = String(s || "").toLowerCase();
  if (x.startsWith("aprob")) return "aprobada";
  if (x.startsWith("rechaz")) return "rechazada";
  if (x.startsWith("cancel")) return "cancelada";
  return "pendiente";
}

export default function MiSolicitudCambioRol({ userId }: MiSolicitudCambioRolProps) {
  const [solicitud, setSolicitud] = useState<Solicitud | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelando, setCancelando] = useState(false);

  useEffect(() => {
    const fetchSolicitud = async () => {
      try {
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
        const res = await fetch(`${backendUrl}/api/cambio-rol/solicitudes/${userId}`, {
          credentials: "include",
        });
        const data = await res.json();
        const list = data?.data || data?.solicitudes || [];
        if (data?.success && Array.isArray(list) && list.length > 0) {
          setSolicitud(list[0]);
        }
      } catch (err) {
        console.error("Error fetching solicitud:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSolicitud();
  }, [userId]);

  const handleCancelar = async () => {
    if (!solicitud || !window.confirm("¿Cancelar la solicitud?")) return;

    setCancelando(true);
    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
      const res = await fetch(
        `${backendUrl}/api/cambio-rol/${solicitud.id_solicitud}/cancelar`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({}),
        }
      );

      const data = await res.json();

      if (data.success) {
        setSolicitud({ ...solicitud, estado: "cancelada" });
      } else {
        setError(data.message || "Error al cancelar solicitud");
      }
    } catch (err) {
      setError("Error al cancelar solicitud");
    } finally {
      setCancelando(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 text-center">
        <div className="inline-block animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!solicitud) {
    return (
      <p className="text-(--text-secondary) text-sm">
        Aún no tienes solicitudes de cambio de rol.
      </p>
    );
  }

  const estado = normalizeEstado(solicitud.estado);

  const badgeStyles: Record<string, { bg: string; text: string; icon: string; label: string }> = {
    pendiente: { bg: "bg-yellow-100", text: "text-yellow-800", icon: "⏳", label: "PENDIENTE" },
    aprobada: { bg: "bg-green-100", text: "text-green-800", icon: "✅", label: "APROBADA" },
    rechazada: { bg: "bg-red-100", text: "text-red-800", icon: "❌", label: "RECHAZADA" },
    cancelada: { bg: "bg-gray-100", text: "text-gray-800", icon: "⭕", label: "CANCELADA" },
  };
  const style = badgeStyles[estado];

  return (
    <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl text-gray-900">
      <div className="flex justify-between items-start mb-4 gap-4">
        <div>
          <h2 className="text-xl font-bold">Mi Solicitud de Cambio de Rol</h2>
          <p className="text-gray-600 text-sm">Estado y detalles de tu solicitud</p>
        </div>
        <span
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${style.bg} ${style.text} font-bold text-sm whitespace-nowrap`}
        >
          {style.icon} {style.label}
        </span>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">❌ {error}</p>
        </div>
      )}

      <div className="space-y-4">
        <div className="pb-4 border-b">
          <p className="text-gray-600 text-sm">Fecha de Solicitud</p>
          <p className="font-medium">
            {new Date(solicitud.fecha_solicitud).toLocaleDateString("es-CO", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>

        {solicitud.motivo && (
          <div className="pb-4 border-b">
            <p className="text-gray-600 text-sm">Motivo enviado</p>
            <p className="font-medium whitespace-pre-line">{solicitud.motivo}</p>
          </div>
        )}

        {solicitud.fecha_resolucion && (
          <div className="pb-4 border-b">
            <p className="text-gray-600 text-sm">
              Fecha de {estado === "aprobada" ? "Aprobación" : "Resolución"}
            </p>
            <p className="font-medium">
              {new Date(solicitud.fecha_resolucion).toLocaleDateString("es-CO", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        )}

        {solicitud.motivo_rechazo && (
          <div className="pb-4 border-b bg-red-50 p-3 rounded-lg">
            <p className="text-gray-600 text-sm">Motivo del Rechazo</p>
            <p className="font-medium text-red-800">{solicitud.motivo_rechazo}</p>
          </div>
        )}

        {estado === "pendiente" && (
          <div className="pt-4">
            <button
              onClick={handleCancelar}
              disabled={cancelando}
              className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition"
            >
              {cancelando ? "Cancelando..." : "Cancelar Solicitud"}
            </button>
            <p className="text-gray-600 text-xs mt-2 text-center">
              Puedes cancelar esta solicitud mientras esté pendiente
            </p>
          </div>
        )}

        {estado === "aprobada" && (
          <div className="pt-4 p-4 bg-green-50 border-l-4 border-green-500 rounded">
            <p className="text-green-800 font-medium">🎉 ¡Felicidades! Tu solicitud fue aprobada.</p>
            <p className="text-green-700 text-sm mt-1">
              Ahora tienes acceso a todas las funciones de conductor. Ve a tu dashboard para ver
              los próximos pasos.
            </p>
          </div>
        )}

        {estado === "rechazada" && (
          <div className="pt-4 p-4 bg-yellow-50 border-l-4 border-yellow-500 rounded">
            <p className="text-yellow-800 font-medium">Tu solicitud fue rechazada</p>
            <p className="text-yellow-700 text-sm mt-1">
              Puedes intentar nuevamente después de revisar el motivo arriba.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
