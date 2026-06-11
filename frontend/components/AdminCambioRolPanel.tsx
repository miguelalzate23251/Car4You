/**
 * 🎛️ Panel de Admin: Gestionar Solicitudes de Cambio de Rol
 *
 * Permite a los administradores:
 * - Ver todas las solicitudes pendientes
 * - Aprobar solicitudes
 * - Rechazar solicitudes con motivo
 * - Ver detalles de licencia
 */

"use client";

import { useEffect, useState } from "react";

interface Solicitud {
  id_solicitud: number;
  id_usuario: number;
  // Backend nuevo: campos planos
  nombre?: string;
  correo?: string;
  telefono?: string;
  motivo?: string;
  // Backend legacy: campos anidados
  usuario?: {
    nombre: string;
    correo: string;
  };
  estado: string;
  fecha_solicitud: string;
  numero_licencia?: string;
  foto_licencia_url?: string;
  vehiculo?: {
    marca: string;
    modelo: string;
    placa: string;
  };
}

interface AdminCambioRolPanelProps {
  adminId: number;
}

export default function AdminCambioRolPanel({
  adminId,
}: AdminCambioRolPanelProps) {
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [procesando, setProcesando] = useState<number | null>(null);

  // Modal
  const [modalAbierto, setModalAbierto] = useState(false);
  const [solicitudSeleccionada, setSolicitudSeleccionada] =
    useState<Solicitud | null>(null);
  const [accion, setAccion] = useState<"aprobar" | "rechazar" | null>(null);
  const [motivo, setMotivo] = useState("");
  const [comentarios, setComentarios] = useState("");

  useEffect(() => {
    const fetchSolicitudes = async () => {
      try {
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
        const res = await fetch(`${backendUrl}/api/cambio-rol/pendientes`, {
          credentials: "include",
        });
        const data = await res.json();

        if (data.success) {
          // Acepta { data: [...] } (nuevo) o { solicitudes: [...] } (legacy)
          setSolicitudes(data.data || data.solicitudes || []);
        } else {
          setError(data.message || "Error al cargar solicitudes");
        }
      } catch (err) {
        setError("Error al cargar solicitudes");
      } finally {
        setLoading(false);
      }
    };

    fetchSolicitudes();
  }, []);

  const handleAprobar = async (solicitud: Solicitud) => {
    setSolicitudSeleccionada(solicitud);
    setAccion("aprobar");
    setModalAbierto(true);
  };

  const handleRechazar = async (solicitud: Solicitud) => {
    setSolicitudSeleccionada(solicitud);
    setAccion("rechazar");
    setModalAbierto(true);
  };

  const handleConfirmar = async () => {
    if (!solicitudSeleccionada) return;

    setProcesando(solicitudSeleccionada.id_solicitud);
    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
      const endpoint =
        accion === "aprobar"
          ? `${backendUrl}/api/cambio-rol/${solicitudSeleccionada.id_solicitud}/aprobar`
          : `${backendUrl}/api/cambio-rol/${solicitudSeleccionada.id_solicitud}/rechazar`;

      const body: Record<string, any> = {
        id_admin: adminId,
        comentarios_admin: comentarios,
      };

      if (accion === "rechazar") {
        body.motivo_rechazo = motivo;
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (data.success) {
        // Actualizar lista
        setSolicitudes(
          solicitudes.filter(
            (s) => s.id_solicitud !== solicitudSeleccionada.id_solicitud
          )
        );
        setModalAbierto(false);
        setMotivo("");
        setComentarios("");
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Error al procesar solicitud");
    } finally {
      setProcesando(null);
    }
  };

  if (loading) {
    return (
      <div className="p-4 text-center">
        <div className="inline-block animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Solicitudes de Cambio de Rol</h2>
          <p className="text-gray-600 text-sm">
            {solicitudes.length} solicitud{solicitudes.length !== 1 ? "es" : ""}{" "}
            pendiente{solicitudes.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="text-3xl">🎛️</div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">❌ {error}</p>
        </div>
      )}

      {solicitudes.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">✅ No hay solicitudes pendientes</p>
        </div>
      ) : (
        <div className="space-y-3">
          {solicitudes.map((solicitud) => (
            <div
              key={solicitud.id_solicitud}
              className="border rounded-lg p-4 hover:bg-gray-50"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-lg">
                    {solicitud.nombre || solicitud.usuario?.nombre || "Usuario"}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    📧 {solicitud.correo || solicitud.usuario?.correo || ""}
                  </p>
                  <p className="text-gray-600 text-sm">
                    📅 {new Date(solicitud.fecha_solicitud).toLocaleDateString("es-CO")}
                  </p>
                  {solicitud.motivo && (
                    <p className="text-gray-700 text-sm mt-2 italic">
                      💬 {solicitud.motivo}
                    </p>
                  )}
                </div>
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full font-bold text-sm">
                  ⏳ PENDIENTE
                </span>
              </div>

              {/* Detalles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 py-3 bg-gray-50 p-3 rounded-lg">
                {solicitud.vehiculo && (
                  <div>
                    <p className="text-gray-600 text-xs">Vehículo</p>
                    <p className="font-medium">
                      {solicitud.vehiculo.marca} {solicitud.vehiculo.modelo}
                    </p>
                    <p className="text-gray-600 text-xs">
                      {solicitud.vehiculo.placa}
                    </p>
                  </div>
                )}

                {solicitud.numero_licencia && (
                  <div>
                    <p className="text-gray-600 text-xs">Licencia</p>
                    <p className="font-medium">{solicitud.numero_licencia}</p>
                  </div>
                )}

                {solicitud.foto_licencia_url && (
                  <div>
                    <p className="text-gray-600 text-xs">Foto Licencia</p>
                    <a
                      href={solicitud.foto_licencia_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                    >
                      📸 Ver foto
                    </a>
                  </div>
                )}
              </div>

              {/* Botones */}
              <div className="flex gap-2">
                <button
                  onClick={() => handleAprobar(solicitud)}
                  disabled={procesando === solicitud.id_solicitud}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition"
                >
                  ✅ Aprobar
                </button>
                <button
                  onClick={() => handleRechazar(solicitud)}
                  disabled={procesando === solicitud.id_solicitud}
                  className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition"
                >
                  ❌ Rechazar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalAbierto && solicitudSeleccionada && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">
              {accion === "aprobar"
                ? "✅ Aprobar Solicitud"
                : "❌ Rechazar Solicitud"}
            </h3>

            <p className="text-gray-600 mb-4">
              Usuario: <span className="font-bold">{solicitudSeleccionada.nombre || solicitudSeleccionada.usuario?.nombre || "Usuario"}</span>
            </p>

            {accion === "rechazar" && (
              <div className="mb-4">
                <label className="block font-bold mb-2">Motivo Rechazo *</label>
                <textarea
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ej: Licencia no válida, datos incompletos, etc"
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  rows={3}
                />
              </div>
            )}

            <div className="mb-4">
              <label className="block font-bold mb-2">
                Comentarios Adicionales
              </label>
              <textarea
                value={comentarios}
                onChange={(e) => setComentarios(e.target.value)}
                placeholder="Opcional: Incluye aquí cualquier comentario para el usuario"
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                rows={2}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setModalAbierto(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmar}
                disabled={
                  procesando === solicitudSeleccionada.id_solicitud ||
                  (accion === "rechazar" && !motivo)
                }
                className={`flex-1 text-white font-bold py-2 px-4 rounded-lg transition ${
                  accion === "aprobar"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                } disabled:bg-gray-400`}
              >
                {procesando === solicitudSeleccionada.id_solicitud
                  ? "Procesando..."
                  : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
