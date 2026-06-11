"use client";

import React, { useState, useEffect } from "react";
import { Truck, Plus, Edit2, Trash2, Save, X, AlertCircle, Check } from "lucide-react";
import { useVehiculos, Vehiculo } from "@/hooks/useVehiculos";
import { apiGet } from "@/lib/api";
import Modal from "@/components/Modal";
import PremiumButton from "@/components/PremiumButton";

interface FormData extends Omit<Vehiculo, 'id_vehiculo' | 'id_conductor' | 'created_at' | 'updated_at' | 'activo'> {
  id_vehiculo?: number;
}

interface Marca {
  id_marca: number;
  nombre: string;
}

export default function MiVehiculoPage() {
  const [usuarioId, setUsuarioId] = useState<string | null>(null);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const { vehiculos, loading, error, fetchVehiculos, createVehiculo, updateVehiculo, deleteVehiculo } = useVehiculos();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);

  const [formData, setFormData] = useState<FormData>({
    placa: "",
    modelo: "",
    anio: new Date().getFullYear(),
    color: "",
    capacidad: 4,
    marca: "",
    id_marca: 0,
  });

  // Cargar usuario desde sesión JWT
  useEffect(() => {
    const init = async () => {
      try {
        const res = await fetch("/api/me", { credentials: "include" });
        const data = await res.json();
        if (res.ok && data?.data?.userId) {
          const uid = String(data.data.userId);
          setUsuarioId(uid);
          fetchVehiculos(uid);
        }
        // Catálogo real de marcas (evita enviar un id_marca inexistente → FK error)
        const m = await apiGet<Marca[]>("/api/data/marcas");
        if (m.success && Array.isArray(m.data)) setMarcas(m.data);
      } catch (err) {
        console.error("Error loading session in vehiculo:", err);
      }
    };
    init();
  }, [fetchVehiculos]);

  const resetForm = () => {
    setFormData({
      placa: "",
      modelo: "",
      anio: new Date().getFullYear(),
      color: "",
      capacidad: 4,
      marca: "",
      id_marca: 0,
    });
    setEditingId(null);
    setSubmitError(null);
  };

  const handleEdit = (vehiculo: Vehiculo) => {
    setFormData({
      placa: vehiculo.placa,
      modelo: vehiculo.modelo,
      anio: vehiculo.anio,
      color: vehiculo.color,
      capacidad: vehiculo.capacidad,
      marca: vehiculo.marca,
      id_marca: vehiculo.id_marca,
      id_vehiculo: vehiculo.id_vehiculo,
    });
    setEditingId(vehiculo.id_vehiculo);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSuccessMessage(null);
    setSubmitLoading(true);

    try {
      if (!usuarioId) throw new Error("Usuario no identificado");

      if (!formData.placa || !formData.modelo || !formData.anio || !formData.id_marca) {
        throw new Error("Placa, modelo, año y marca son requeridos");
      }
      if (formData.placa.trim().length < 5) {
        throw new Error("La placa no es válida.");
      }
      const anioMax = new Date().getFullYear() + 1;
      if (Number(formData.anio) < 1990 || Number(formData.anio) > anioMax) {
        throw new Error(`El año debe estar entre 1990 y ${anioMax}.`);
      }
      const cap = Number(formData.capacidad);
      if (!Number.isInteger(cap) || cap < 1 || cap > 7) {
        throw new Error("La capacidad debe ser un número entre 1 y 7.");
      }

      const viajeData = {
        placa: formData.placa.toUpperCase(),
        modelo: formData.modelo,
        anio: Number(formData.anio),
        color: formData.color,
        capacidad: Number(formData.capacidad),
        id_marca: formData.id_marca,
        marca: formData.marca,
        id_conductor: parseInt(usuarioId),
      };

      if (editingId) {
        await updateVehiculo(usuarioId, editingId, viajeData as Partial<Vehiculo>);
        setSuccessMessage("Vehículo actualizado exitosamente");
      } else {
        await createVehiculo(usuarioId, viajeData as unknown as Omit<Vehiculo, "id_vehiculo">);
        setSuccessMessage("Vehículo creado exitosamente");
      }

      setIsModalOpen(false);
      resetForm();

      setTimeout(() => {
        setSuccessMessage(null);
        fetchVehiculos(usuarioId);
      }, 2000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error desconocido";
      setSubmitError(msg);
      console.error(err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    setSubmitError(null);
    setSubmitLoading(true);

    try {
      if (!usuarioId) throw new Error("Usuario no identificado");
      await deleteVehiculo(usuarioId, id);
      setSuccessMessage("Vehículo eliminado exitosamente");
      setShowDeleteConfirm(null);

      setTimeout(() => {
        setSuccessMessage(null);
        fetchVehiculos(usuarioId);
      }, 2000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error al eliminar";
      setSubmitError(msg);
      console.error(err);
    } finally {
      setSubmitLoading(false);
    }
  };

  if (!usuarioId) {
    return (
      <div className="space-y-8">
        <div className="text-center py-8 text-(--text-secondary)">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8 reveal">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <p className="section-eyebrow">Mi flota</p>
          <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
              className="text-3xl font-bold text-(--text)">
            Mis Vehículos
          </h1>
          <p className="text-sm text-(--text-secondary)">Gestiona la información de tus vehículos.</p>
        </div>
        <PremiumButton
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          icon={<Plus className="h-5 w-5" />}
          variant="primary"
        >
          Agregar Vehículo
        </PremiumButton>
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

      {/* Lista de Vehículos */}
      {loading && !vehiculos.length ? (
        <div className="rounded-xl border border-(--border) bg-(--bg-secondary) p-12 text-center">
          <Truck className="h-12 w-12 text-(--text-secondary) mx-auto mb-4 opacity-50" />
          <p className="text-(--text-secondary) font-medium">Cargando vehículos...</p>
        </div>
      ) : vehiculos.length === 0 ? (
        <div className="rounded-xl border border-(--border) bg-(--bg-secondary) p-12 text-center">
          <Truck className="h-12 w-12 text-(--text-secondary) mx-auto mb-4 opacity-50" />
          <p className="text-(--text-secondary) font-medium">No tienes vehículos registrados</p>
          <p className="text-sm text-(--text-secondary) mt-1">Agrega tu primer vehículo para empezar a publicar viajes.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {vehiculos.map((vehiculo) => (
            <div
              key={vehiculo.id_vehiculo}
              className="rounded-xl border border-(--border) bg-(--bg-secondary) p-6 hover:border-(--accent-500)/50 transition-all"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-(--text)">
                    {vehiculo.marca} {vehiculo.modelo}
                  </h3>
                  <p className="text-sm text-(--text-secondary) mt-1">
                    {vehiculo.anio} • Placa: <span className="font-mono font-bold">{vehiculo.placa}</span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <PremiumButton
                    onClick={() => handleEdit(vehiculo)}
                    icon={<Edit2 className="h-4 w-4" />}
                    variant="secondary"
                    className="px-3 py-1.5 text-sm whitespace-nowrap"
                  >
                    Editar
                  </PremiumButton>
                  <PremiumButton
                    onClick={() => setShowDeleteConfirm(vehiculo.id_vehiculo)}
                    icon={<Trash2 className="h-4 w-4" />}
                    variant="danger"
                    className="px-3 py-1.5 text-sm whitespace-nowrap"
                  >
                    Eliminar
                  </PremiumButton>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-(--text-secondary) mb-1">Color</p>
                  <p className="font-semibold text-(--text)">{vehiculo.color || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-(--text-secondary) mb-1">Capacidad</p>
                  <p className="font-semibold text-(--text)">{vehiculo.capacidad} personas</p>
                </div>
                <div>
                  <p className="text-xs text-(--text-secondary) mb-1">Estado</p>
                  <p className={`font-semibold ${vehiculo.activo === 1 ? 'text-(--success)' : 'text-(--warning)'}`}>
                    {vehiculo.activo === 1 ? "Activo" : "Inactivo"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-(--text-secondary) mb-1">Marca</p>
                  <p className="font-semibold text-(--text)">{vehiculo.marca || "—"}</p>
                </div>
              </div>

              {/* Confirmación de eliminación */}
              {showDeleteConfirm === vehiculo.id_vehiculo && (
                <div className="mt-4 p-4 rounded-lg bg-(--warning)/10 border border-(--warning)/30 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-(--text)">¿Eliminar este vehículo?</p>
                    <p className="text-xs text-(--text-secondary) mt-1">Esta acción no se puede deshacer</p>
                  </div>
                  <div className="flex gap-2">
                    <PremiumButton
                      onClick={() => setShowDeleteConfirm(null)}
                      icon={<X className="h-4 w-4" />}
                      variant="secondary"
                      className="px-3 py-1 text-sm"
                    >
                      Cancelar
                    </PremiumButton>
                    <PremiumButton
                      onClick={() => handleDelete(vehiculo.id_vehiculo)}
                      disabled={submitLoading}
                      loading={submitLoading}
                      icon={!submitLoading && <Trash2 className="h-4 w-4" />}
                      variant="danger"
                      className="px-3 py-1 text-sm"
                    >
                      {submitLoading ? "Eliminando..." : "Eliminar"}
                    </PremiumButton>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal Crear/Editar */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={editingId ? "Editar Vehículo" : "Agregar Nuevo Vehículo"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {submitError && (
            <div className="p-3 rounded-lg bg-(--warning)/20 border border-(--warning) text-(--warning) text-sm flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-(--text) mb-2">Marca *</label>
              <select
                value={formData.id_marca}
                onChange={(e) => {
                  const id = parseInt(e.target.value);
                  const marca = marcas.find(m => m.id_marca === id);
                  setFormData({ ...formData, id_marca: id, marca: marca?.nombre || "" });
                }}
                required
                className="w-full px-3 py-2 rounded-lg border border-(--border) bg-(--bg-tertiary) text-(--text) focus:border-(--accent-500) focus:ring-2 focus:ring-(--accent-500)/30"
              >
                <option value={0}>Selecciona marca</option>
                {marcas.map((marca) => (
                  <option key={marca.id_marca} value={marca.id_marca}>
                    {marca.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-(--text) mb-2">Modelo *</label>
              <input
                type="text"
                value={formData.modelo}
                onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
                placeholder="Ej: Corolla"
                required
                className="w-full px-3 py-2 rounded-lg border border-(--border) bg-(--bg-tertiary) text-(--text) placeholder-(--text-subtle) focus:border-(--accent-500) focus:ring-2 focus:ring-(--accent-500)/30"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-(--text) mb-2">Placa *</label>
              <input
                type="text"
                value={formData.placa}
                onChange={(e) => setFormData({ ...formData, placa: e.target.value.toUpperCase() })}
                placeholder="Ej: ABC-123"
                required
                className="w-full px-3 py-2 rounded-lg border border-(--border) bg-(--bg-tertiary) text-(--text) placeholder-(--text-subtle) focus:border-(--accent-500) focus:ring-2 focus:ring-(--accent-500)/30 font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-(--text) mb-2">Año *</label>
              <input
                type="number"
                value={formData.anio}
                onChange={(e) => setFormData({ ...formData, anio: parseInt(e.target.value) })}
                placeholder="2024"
                min="1990"
                max={new Date().getFullYear() + 1}
                required
                className="w-full px-3 py-2 rounded-lg border border-(--border) bg-(--bg-tertiary) text-(--text) focus:border-(--accent-500) focus:ring-2 focus:ring-(--accent-500)/30"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-(--text) mb-2">Color</label>
              <input
                type="text"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                placeholder="Ej: Blanco"
                className="w-full px-3 py-2 rounded-lg border border-(--border) bg-(--bg-tertiary) text-(--text) placeholder-(--text-subtle) focus:border-(--accent-500) focus:ring-2 focus:ring-(--accent-500)/30"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-(--text) mb-2">Capacidad (personas)</label>
              <input
                type="number"
                value={formData.capacidad}
                onChange={(e) => setFormData({ ...formData, capacidad: parseInt(e.target.value) })}
                min="1"
                max="7"
                className="w-full px-3 py-2 rounded-lg border border-(--border) bg-(--bg-tertiary) text-(--text) focus:border-(--accent-500) focus:ring-2 focus:ring-(--accent-500)/30"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <PremiumButton
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                resetForm();
              }}
              icon={<X className="h-5 w-5" />}
              variant="danger"
            >
              Cancelar
            </PremiumButton>
            <PremiumButton
              type="submit"
              disabled={submitLoading}
              loading={submitLoading}
              icon={!submitLoading && <Save className="h-5 w-5" />}
              variant="success"
            >
              {submitLoading ? "Guardando..." : (editingId ? "Actualizar" : "Agregar")}
            </PremiumButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
