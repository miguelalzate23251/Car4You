"use client";

import React, { useEffect, useState } from "react";
import { MapPin, Users, DollarSign, MoreVertical, Edit2, Trash2, AlertCircle, Check, ChevronDown, X, Loader } from "lucide-react";
import { useViajes } from "@/hooks/useViajes";
import Modal from "@/components/Modal";
import PremiumButton from "@/components/PremiumButton";

export default function MisViajosPage() {
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
  const [usuarioId, setUsuarioId] = useState<string | null>(null);
  const { viajes, loading, error, fetchViajes, deleteViaje } = useViajes();

  const [filterEstado, setFilterEstado] = useState<string>("todos");
  const [showActions, setShowActions] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingViaje, setEditingViaje] = useState<any>(null);
  const [editFormData, setEditFormData] = useState({ origen: "", destino: "", precio: 0, fecha_inicio: "" });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [completingViaje, setCompletingViaje] = useState<number | null>(null);

  // Cargar usuario e inicializar desde sesión JWT
  useEffect(() => {
    const init = async () => {
      try {
        const res = await fetch("/api/me", { credentials: "include" });
        const data = await res.json();
        if (res.ok && data?.data?.userId) {
          const uid = String(data.data.userId);
          setUsuarioId(uid);
          fetchViajes(uid);
        }
      } catch (err) {
        console.error("Error loading session in viajes:", err);
      }
    };
    init();
  }, [fetchViajes]);

  const handleDelete = async (viajeId: number) => {
    setSubmitError(null);
    setSubmitLoading(true);

    try {
      if (!usuarioId) throw new Error("Usuario no identificado");
      await deleteViaje(usuarioId, viajeId);
      setSuccessMessage("Viaje cancelado exitosamente");
      setShowDeleteConfirm(null);

      setTimeout(() => {
        setSuccessMessage(null);
        fetchViajes(usuarioId);
      }, 2000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error al cancelar viaje";
      setSubmitError(msg);
      console.error(err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEditClick = (viaje: any) => {
    setEditingViaje(viaje);
    setEditFormData({
      origen: viaje.origen,
      destino: viaje.destino,
      precio: viaje.precio,
      fecha_inicio: viaje.fecha_inicio,
    });
    setShowEditModal(true);
    setShowActions(null);
  };

  const handleEditSubmit = async () => {
    if (!usuarioId || !editingViaje) return;

    setSubmitError(null);
    setSubmitLoading(true);

    try {
      const response = await fetch(
        `${BACKEND}/api/conductor/viajes/${usuarioId}/${editingViaje.id_viaje}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(editFormData),
        }
      );

      const data = await response.json();
      if (!data.success) throw new Error(data.message || "Error al editar viaje");

      setSuccessMessage("Viaje actualizado exitosamente");
      setShowEditModal(false);

      setTimeout(() => {
        setSuccessMessage(null);
        fetchViajes(usuarioId);
      }, 2000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error al editar viaje";
      setSubmitError(msg);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleComplete = async (viajeId: number) => {
    if (!usuarioId) return;

    setCompletingViaje(viajeId);

    try {
      const response = await fetch(
        `${BACKEND}/api/conductor/viajes/${usuarioId}/${viajeId}/completar`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        }
      );

      const data = await response.json();
      if (!data.success) throw new Error(data.message || "Error al completar viaje");

      setSuccessMessage("Viaje marcado como completado");

      setTimeout(() => {
        setSuccessMessage(null);
        fetchViajes(usuarioId);
      }, 2000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error al completar viaje";
      setSubmitError(msg);
    } finally {
      setCompletingViaje(null);
    }
  };

  // Filtrar viajes
  const viagesFiltrados = filterEstado === "todos"
    ? viajes
    : viajes.filter(v => v.id_estado_viaje === parseInt(filterEstado));

  // Estadísticas
  const totalIngresos = viagesFiltrados.reduce((acc, v) => acc + (v.precio * v.pasajeros_confirmados), 0);
  const totalPasajeros = viagesFiltrados.reduce((acc, v) => acc + v.pasajeros_confirmados, 0);

  if (!usuarioId) {
    return (
      <div className="space-y-8">
        <div className="text-center py-8 text-(--text-secondary)">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-(--text)">Mis Viajes Publicados</h1>
        <p className="text-(--text-secondary) mt-2">Gestiona los viajes que has publicado y ve las solicitudes de pasajeros.</p>
      </div>

      {/* Mensajes */}
      {successMessage && (
        <div className="p-4 rounded-lg bg-(--success)/20 border border-(--success) text-(--success) flex items-center gap-2">
          <Check className="h-5 w-5" />
          {successMessage}
        </div>
      )}
      {submitError && (
        <div className="p-4 rounded-lg bg-(--warning)/20 border border-(--warning) text-(--warning) flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          {submitError}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-lg bg-(--warning)/20 border border-(--warning) text-(--warning) flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          {error}
        </div>
      )}

      {/* Estadísticas rápidas */}
      {viajes.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-(--bg-secondary) border border-(--border)">
            <p className="text-sm text-(--text-secondary) mb-1">Viajes Publicados</p>
            <p className="text-2xl font-bold text-(--text)">{viagesFiltrados.length}</p>
          </div>
          <div className="p-4 rounded-lg bg-(--bg-secondary) border border-(--border)">
            <p className="text-sm text-(--text-secondary) mb-1">Pasajeros Confirmados</p>
            <p className="text-2xl font-bold text-(--text)">{totalPasajeros}</p>
          </div>
          <div className="p-4 rounded-lg bg-(--bg-secondary) border border-(--border)">
            <p className="text-sm text-(--text-secondary) mb-1">Ingresos Generados</p>
            <p className="text-2xl font-bold text-(--accent-400)">${totalIngresos.toLocaleString()}</p>
          </div>
        </div>
      )}

      {/* Filtros */}
      {viajes.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilterEstado("todos")}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              filterEstado === "todos"
                ? "bg-(--accent-600) text-white"
                : "bg-(--bg-secondary) border border-(--border) text-(--text) hover:border-(--accent-500)"
            }`}
          >
            Todos ({viajes.length})
          </button>
          <button
            onClick={() => setFilterEstado("1")}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              filterEstado === "1"
                ? "bg-(--success) text-white"
                : "bg-(--bg-secondary) border border-(--border) text-(--text) hover:border-(--success)"
            }`}
          >
            Activos ({viajes.filter(v => v.id_estado_viaje === 1).length})
          </button>
        </div>
      )}

      {/* Lista de Viajes */}
      {loading && !viajes.length ? (
        <div className="rounded-xl border border-(--border) bg-(--bg-secondary) p-12 text-center">
          <p className="text-(--text-secondary) font-medium">Cargando viajes...</p>
        </div>
      ) : viagesFiltrados.length === 0 ? (
        <div className="rounded-xl border border-(--border) bg-(--bg-secondary) p-12 text-center">
          <MapPin className="h-12 w-12 text-(--text-secondary) mx-auto mb-4 opacity-50" />
          <p className="text-(--text-secondary) font-medium">
            {filterEstado === "todos" ? "No tienes viajes publicados aún." : "No hay viajes con este estado"}
          </p>
          <p className="text-sm text-(--text-secondary) mt-1">
            {filterEstado === "todos" && "Publica tu primer viaje para que los pasajeros puedan reservar."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {viagesFiltrados.map((viaje) => (
            <div
              key={viaje.id_viaje}
              className="group rounded-xl border border-(--border) bg-gradient-to-r from-(--bg-secondary) via-(--bg-secondary)/95 to-(--bg-secondary) p-5 hover:border-(--accent-500)/50 hover:shadow-lg transition-all duration-300"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {/* Ruta */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-(--accent-400)" />
                      <p className="font-semibold text-(--text) text-lg">{viaje.origen} → {viaje.destino}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold ${
                      viaje.id_estado_viaje === 1
                        ? 'bg-(--success)/20 text-(--success)'
                        : 'bg-(--warning)/20 text-(--warning)'
                    }`}>
                      {viaje.id_estado_viaje === 1 ? '● Activo' : '⚠ ' + (viaje.estado_nombre || 'Cancelado')}
                    </span>
                  </div>

                  {/* Fecha y hora */}
                  <div className="flex items-center gap-2 text-(--text-secondary) mb-4">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm">
                      {new Date(viaje.fecha_inicio).toLocaleDateString('es-CO', {
                        month: 'long',
                        day: 'numeric'
                      })} a las {new Date(viaje.fecha_inicio).toLocaleTimeString('es-CO', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>

                  {/* Detalles en grid */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 text-sm">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-(--accent-400)" />
                      <div>
                        <p className="text-(--text-secondary)">Precio por cupo</p>
                        <p className="font-bold text-(--text)">${viaje.precio.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-(--accent-400)" />
                      <div>
                        <p className="text-(--text-secondary)">Cupos</p>
                        <p className="font-bold text-(--text)">
                          {viaje.pasajeros_confirmados}/{viaje.cupos_total} ocupados
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-(--text-secondary)">Disponibles</p>
                      <p className="font-bold text-(--text)">{viaje.cupos_total - viaje.pasajeros_confirmados}</p>
                    </div>
                    <div>
                      <p className="text-(--text-secondary)">Ingresos</p>
                      <p className="font-bold text-(--accent-400)">
                        ${(viaje.precio * viaje.pasajeros_confirmados).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Botones de acciones */}
                <div className="flex flex-col gap-2 relative">
                  <button
                    onClick={() => setShowActions(showActions === viaje.id_viaje ? null : viaje.id_viaje)}
                    className="flex items-center justify-center h-10 w-10 rounded-lg bg-(--bg-tertiary) text-(--text-secondary) hover:bg-(--accent-600)/20 hover:text-(--accent-400) transition-all"
                    title="Más acciones"
                  >
                    <MoreVertical className="h-5 w-5" />
                  </button>

                  {/* Menú desplegable */}
                  {showActions === viaje.id_viaje && (
                    <div className="absolute right-0 top-12 bg-(--bg-secondary) border border-(--border) rounded-lg overflow-hidden shadow-lg z-10 min-w-44 space-y-1 p-1">
                      <PremiumButton
                        onClick={() => handleEditClick(viaje)}
                        icon={<Edit2 className="h-4 w-4" />}
                        variant="secondary"
                        className="w-full px-3 py-1.5 text-sm justify-start"
                      >
                        Editar viaje
                      </PremiumButton>
                      <PremiumButton
                        onClick={() => handleComplete(viaje.id_viaje)}
                        disabled={completingViaje === viaje.id_viaje}
                        icon={completingViaje === viaje.id_viaje ? <Loader className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                        variant="secondary"
                        className="w-full px-3 py-1.5 text-sm justify-start"
                      >
                        {completingViaje === viaje.id_viaje ? "Completando..." : "Completar viaje"}
                      </PremiumButton>
                      <PremiumButton
                        onClick={() => {
                          setShowDeleteConfirm(viaje.id_viaje);
                          setShowActions(null);
                        }}
                        icon={<Trash2 className="h-4 w-4" />}
                        variant="danger"
                        className="w-full px-3 py-1.5 text-sm justify-start"
                      >
                        Cancelar viaje
                      </PremiumButton>
                    </div>
                  )}
                </div>
              </div>

              {/* Confirmación de cancelación */}
              {showDeleteConfirm === viaje.id_viaje && (
                <div className="mt-4 p-4 rounded-lg bg-(--warning)/10 border border-(--warning)/30 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-(--text)">¿Cancelar este viaje?</p>
                    <p className="text-xs text-(--text-secondary) mt-1">
                      Los pasajeros serán notificados sobre la cancelación
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <PremiumButton
                      onClick={() => setShowDeleteConfirm(null)}
                      icon={<X className="h-4 w-4" />}
                      variant="secondary"
                      className="px-3 py-1 text-sm"
                    >
                      No, mantener
                    </PremiumButton>
                    <PremiumButton
                      onClick={() => handleDelete(viaje.id_viaje)}
                      disabled={submitLoading}
                      loading={submitLoading}
                      icon={!submitLoading && <Trash2 className="h-4 w-4" />}
                      variant="danger"
                      className="px-3 py-1 text-sm"
                    >
                      {submitLoading ? "Cancelando..." : "Sí, cancelar"}
                    </PremiumButton>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal de edición de viaje */}
      {showEditModal && editingViaje && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="rounded-2xl bg-(--bg) border border-(--border) max-w-md w-full p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-(--text) mb-4">Editar Viaje</h2>

            {submitError && (
              <div className="mb-4 p-3 rounded-lg bg-(--danger)/20 border border-(--danger) text-(--danger) text-sm flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {submitError}
              </div>
            )}

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-(--text) mb-2">Origen</label>
                <input
                  type="text"
                  value={editFormData.origen}
                  onChange={(e) => setEditFormData({ ...editFormData, origen: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-(--bg-secondary) border border-(--border) text-(--text) focus:ring-2 focus:ring-(--accent-500) outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-(--text) mb-2">Destino</label>
                <input
                  type="text"
                  value={editFormData.destino}
                  onChange={(e) => setEditFormData({ ...editFormData, destino: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-(--bg-secondary) border border-(--border) text-(--text) focus:ring-2 focus:ring-(--accent-500) outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-(--text) mb-2">Precio</label>
                <input
                  type="number"
                  value={editFormData.precio}
                  onChange={(e) => setEditFormData({ ...editFormData, precio: Number(e.target.value) })}
                  className="w-full px-4 py-2 rounded-lg bg-(--bg-secondary) border border-(--border) text-(--text) focus:ring-2 focus:ring-(--accent-500) outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-(--text) mb-2">Fecha y Hora</label>
                <input
                  type="datetime-local"
                  value={new Date(editFormData.fecha_inicio).toISOString().slice(0, 16)}
                  onChange={(e) => setEditFormData({ ...editFormData, fecha_inicio: new Date(e.target.value).toISOString() })}
                  className="w-full px-4 py-2 rounded-lg bg-(--bg-secondary) border border-(--border) text-(--text) focus:ring-2 focus:ring-(--accent-500) outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowEditModal(false)}
                className="flex-1 px-4 py-2 rounded-lg border border-(--border) text-(--text) hover:bg-(--bg-secondary) transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleEditSubmit}
                disabled={submitLoading}
                className="flex-1 px-4 py-2 rounded-lg bg-(--accent-600) text-white hover:bg-(--accent-700) disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              >
                {submitLoading ? <Loader className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {submitLoading ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Calendar({ className }: { className: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}
