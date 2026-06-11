"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { Truck, DollarSign, Users, Clock, AlertCircle, Plus, Phone, Edit2, Save, X, RotateCcw, Trash2, BarChart3, ChevronDown } from "lucide-react";
import Modal from "@/components/Modal";
import { useConductor } from "@/hooks/useConductor";
import PremiumButton from "@/components/PremiumButton";
import StatCard from "@/components/StatCard";
import GamificationPanel from "@/components/GamificationPanel";
import { useGamificacion } from "@/hooks/useGamificacion";
import PlaceAutocomplete from "@/components/PlaceAutocomplete";
import type { Lugar } from "@/lib/geocode-medellin";

const TripMapPicker = dynamic(() => import("@/components/TripMapPicker"), { ssr: false });

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

interface OracleVehiculo {
  id_vehiculo: number;
  placa: string;
  modelo: string;
  marca?: string;
  capacidad?: number;
}

interface OracleViaje {
  id_viaje: number;
  origen: string;
  destino: string;
  precio: number;
  fecha_inicio: string;
  cupos_disponibles: number;
  pasajeros_confirmados: number;
  estado_nombre?: string;
}

interface OracleReserva {
  ID_RESERVA: number;
  ID_VIAJE: number;
  ORIGEN: string;
  DESTINO: string;
  FECHA_INICIO: string;
  PRECIO?: number;
  PASAJERO: string;
  TELEFONO?: string;
  ESTADO: string;
}

export default function ConductorPage() {
  const [usuarioId, setUsuarioId] = useState<string | null>(null);
  const { conductor, loading: conductorLoading, fetchConductor, updateConductor } = useConductor();

  // Oracle state
  const [vehiculos, setVehiculos] = useState<OracleVehiculo[]>([]);
  const [selectedVehiculo, setSelectedVehiculo] = useState<number | null>(null);
  const [misTrips, setMisTrips] = useState<OracleViaje[]>([]);
  const [misReservas, setMisReservas] = useState<OracleReserva[]>([]);

  // Form state
  const [formOrigen, setFormOrigen] = useState<Lugar | null>(null);
  const [formDestino, setFormDestino] = useState<Lugar | null>(null);
  const [formData, setFormData] = useState({ dia: "", mes: "", time: "", price: "", seats: "" });

  const [tab, setTab] = useState<"resumen" | "publicar" | "viajes">("resumen");
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [editedPhone, setEditedPhone] = useState("");
  const [editedName, setEditedName] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchMisTrips = useCallback(async (uid: string) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/conductor/viajes/${uid}`, { credentials: "include" });
      const data = await res.json();
      if (data.success) setMisTrips(data.data || []);
    } catch { /* swallow */ }
  }, []);

  const fetchMisReservas = useCallback(async (uid: string) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/conductor/reservas/${uid}`, { credentials: "include" });
      const data = await res.json();
      if (data.success) setMisReservas(data.data || []);
    } catch { /* swallow */ }
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        const meRes = await fetch("/api/me", { credentials: "include" });
        const meData = await meRes.json();
        if (!meRes.ok || !meData?.data) return;
        const uid = String(meData.data.userId);
        setUsuarioId(uid);
        fetchConductor(uid);
        fetchMisTrips(uid);
        fetchMisReservas(uid);

        // Cargar vehículos
        const vRes = await fetch(`${BACKEND_URL}/api/conductor/vehiculos/${uid}`, { credentials: "include" });
        const vData = await vRes.json();
        if (vData.success && vData.data?.length > 0) {
          setVehiculos(vData.data);
          setSelectedVehiculo(vData.data[0].id_vehiculo);
        }
      } catch (err) {
        console.error("Error loading session:", err);
      }
    };
    init();
  }, [fetchConductor, fetchMisTrips, fetchMisReservas]);

  useEffect(() => {
    if (conductor) {
      setEditedPhone(conductor.telefono || "");
      setEditedName(conductor.nombre || "");
    }
  }, [conductor]);

  const { data: gamif, loading: gamifLoading } = useGamificacion(usuarioId ? Number(usuarioId) : null);

  const resetForm = () => {
    setFormOrigen(null);
    setFormDestino(null);
    setFormData({ dia: "", mes: "", time: "", price: "", seats: "" });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSuccessMessage(null);

    if (!usuarioId) { setSubmitError("Usuario no identificado."); return; }
    if (!formOrigen || !formDestino) { setSubmitError("Selecciona el origen y el destino usando el buscador."); return; }
    if (!formData.dia || !formData.mes) { setSubmitError("Indica el día y el mes de salida."); return; }
    const precio = parseFloat(formData.price);
    if (!precio || precio <= 0) { setSubmitError("Indica un precio válido (mayor a 0)."); return; }
    if (vehiculos.length === 0) {
      setSubmitError("Debes registrar un vehículo antes de publicar viajes. Ve a la sección Vehículo.");
      return;
    }
    if (!selectedVehiculo) { setSubmitError("Selecciona un vehículo."); return; }

    // Cupos: entre 1 y la capacidad del vehículo seleccionado
    const capVehiculo = vehiculos.find((v) => v.id_vehiculo === selectedVehiculo)?.capacidad ?? 4;
    const cupos = parseInt(formData.seats, 10) || capVehiculo;
    if (cupos < 1) { setSubmitError("Los cupos deben ser al menos 1."); return; }
    if (cupos > capVehiculo) { setSubmitError(`Los cupos no pueden superar la capacidad del vehículo (${capVehiculo}).`); return; }

    // Fecha: solo día y mes; el año se calcula automáticamente (próxima ocurrencia)
    const dia = parseInt(formData.dia, 10);
    const mes = parseInt(formData.mes, 10);
    const [hh, mm] = (formData.time || "00:00").split(":").map((x) => parseInt(x, 10));
    const ahora = new Date();
    let anio = ahora.getFullYear();
    let salida = new Date(anio, mes - 1, dia, hh || 0, mm || 0);
    if (salida.getMonth() !== mes - 1) { setSubmitError("La fecha (día/mes) no es válida."); return; }
    if (salida.getTime() < ahora.getTime()) { anio += 1; salida = new Date(anio, mes - 1, dia, hh || 0, mm || 0); }
    const pad = (n: number) => String(n).padStart(2, "0");
    const fecha_inicio = `${anio}-${pad(mes)}-${pad(dia)}T${pad(hh || 0)}:${pad(mm || 0)}`;

    setSubmitLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/conductor/viajes/${usuarioId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          id_vehiculo: selectedVehiculo,
          origen: formOrigen.label,
          destino: formDestino.label,
          lat_origen: formOrigen.lat ?? null,
          lng_origen: formOrigen.lng ?? null,
          lat_destino: formDestino.lat ?? null,
          lng_destino: formDestino.lng ?? null,
          precio,
          fecha_inicio,
          cupos,
        }),
      });
      const data = await res.json();
      if (!data.success) { setSubmitError(data.message || "Error al publicar el viaje."); return; }
      setSuccessMessage("¡Viaje publicado! Ya es visible para los pasajeros.");
      resetForm();
      setTab("viajes");
      await fetchMisTrips(usuarioId);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch {
      setSubmitError("No se pudo conectar con el servidor.");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteTrip = async (viajeId: number) => {
    if (!usuarioId) return;
    try {
      await fetch(`${BACKEND_URL}/api/conductor/viajes/${usuarioId}/${viajeId}`, {
        method: "DELETE",
        credentials: "include",
      });
      await fetchMisTrips(usuarioId);
    } catch { /* swallow */ }
  };

  const handleSaveProfile = async () => {
    setSubmitError(null);
    setSuccessMessage(null);
    setSubmitLoading(true);
    try {
      if (!usuarioId) throw new Error("Usuario no identificado");
      const updates: Record<string, string> = {};
      if (editedName !== conductor?.nombre) updates.nombre = editedName;
      if (editedPhone !== conductor?.telefono) updates.telefono = editedPhone;
      if (Object.keys(updates).length === 0) {
        setSuccessMessage("Sin cambios para guardar");
        setTimeout(() => setSuccessMessage(null), 2000);
        return;
      }
      await updateConductor(usuarioId, updates);
      setSuccessMessage("Perfil actualizado exitosamente");
      setIsProfileModalOpen(false);
      setTimeout(() => setSuccessMessage(null), 2000);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Error al actualizar perfil");
    } finally {
      setSubmitLoading(false);
    }
  };

  if (!usuarioId) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center reveal">
          <div className="inline-block animate-spin h-8 w-8 border-2 border-(--accent-500) border-t-transparent rounded-full mb-4" />
          <p className="text-(--text-muted)">Cargando tu panel…</p>
        </div>
      </div>
    );
  }

  const totalIngresos = misReservas.reduce((acc, r) => acc + Number(r.PRECIO || 0), 0);

  const TABS = [
    { id: "resumen"  as const, label: "Resumen",        Icon: BarChart3 },
    { id: "publicar" as const, label: "Publicar Viaje", Icon: Plus      },
    { id: "viajes"   as const, label: "Mis Viajes",     Icon: Truck     },
  ];

  const inputClass = "w-full px-4 py-2 rounded-lg border border-(--border) bg-(--bg-tertiary) text-(--text) placeholder-(--text-subtle) focus:border-(--accent-500) focus:ring-2 focus:ring-(--accent-500)/30";

  return (
    <div className="space-y-5">
      {successMessage && (
        <div className="p-4 rounded-lg bg-(--success)/20 border border-(--success) text-(--success)">{successMessage}</div>
      )}
      {submitError && (
        <div className="p-4 rounded-lg bg-(--warning)/20 border border-(--warning) text-(--warning)">{submitError}</div>
      )}

      {/* Pestañas */}
      <div className="flex gap-1 p-1 rounded-xl bg-(--bg-secondary) border border-(--border)">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
              tab === t.id
                ? "bg-(--accent-600) text-white shadow-sm"
                : "text-(--text-secondary) hover:text-(--text) hover:bg-(--bg-tertiary)"
            }`}
          >
            <t.Icon className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {/* ── Tab: Resumen ── */}
      {tab === "resumen" && (
        <div className="space-y-5">
          {conductorLoading ? (
            <div className="text-center py-12 text-(--text-secondary)">Cargando perfil...</div>
          ) : conductor ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 rounded-2xl overflow-hidden bg-linear-to-br from-(--accent-600)/20 to-(--violet-500)/10 border border-(--accent-500)/40 p-6 h-fit">
                <div className="flex flex-col items-center text-center">
                  <div className="w-24 h-24 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-(--accent-600)/40" style={{ background: "var(--gradient-route)" }}>
                    <Truck className="h-12 w-12 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-(--text) mb-1">{conductor.nombre}</h3>
                  <div className="flex items-center justify-center gap-1 text-(--accent-400) font-semibold text-sm mb-4">
                    <span>🌟</span><span>{conductor.calificacion_promedio.toFixed(1)}/5.0</span>
                  </div>
                  <p className="text-xs text-(--success) bg-(--success)/20 px-3 py-1 rounded-full mb-4 font-semibold">✓ Conductor Verificado</p>
                  <PremiumButton onClick={() => setIsProfileModalOpen(true)} icon={<Edit2 className="h-4 w-4" />} variant="secondary" className="w-full">
                    Editar Perfil
                  </PremiumButton>
                </div>
              </div>
              <div className="lg:col-span-2 space-y-6">
                <div className="rounded-2xl overflow-hidden bg-linear-to-br from-(--success)/15 to-(--accent-600)/5 border-2 border-(--success)/50 p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-lg bg-(--success)/30"><Phone className="h-6 w-6 text-(--success)" /></div>
                    <div className="flex-1">
                      <p className="text-xs uppercase tracking-widest text-(--success) font-bold mb-2">Número de Contacto</p>
                      <p className="text-3xl font-bold text-(--text) mb-2">{conductor.telefono || "No registrado"}</p>
                      <p className="text-sm text-(--text-secondary) leading-relaxed">Visible para pasajeros después de aceptar tu viaje.</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-(--bg-secondary) border border-(--border) p-5">
                    <p className="text-xs uppercase tracking-widest text-(--accent-400) font-bold mb-2">Email</p>
                    <p className="text-base font-bold text-(--text) break-all">{conductor.correo}</p>
                  </div>
                  <div className="rounded-xl bg-(--bg-secondary) border border-(--border) p-5">
                    <p className="text-xs uppercase tracking-widest text-(--accent-400) font-bold mb-2">Calificación</p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-3xl font-bold text-(--accent-400)">{conductor.calificacion_promedio.toFixed(1)}</p>
                      <p className="text-lg text-(--text-secondary)">/ 5.0 ⭐</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <AlertCircle className="h-12 w-12 text-(--warning) mx-auto mb-4" />
              <p className="text-(--warning)">Error al cargar perfil</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <StatCard index={0} label="Viajes publicados" value={misTrips.length} icon={<Truck className="h-5 w-5" />} tone="accent" />
            <StatCard index={1} label="Pasajeros (reservas)" value={misReservas.length} icon={<Users className="h-5 w-5" />} tone="violet" />
            <StatCard index={2} label="Ingresos estimados" value={`$${totalIngresos.toLocaleString("es-CO")}`} icon={<DollarSign className="h-5 w-5" />} tone="success" />
            <StatCard index={3} label="Calificación" value={`${(conductor?.calificacion_promedio || 0).toFixed(1)}/5`} icon={<Clock className="h-5 w-5" />} tone="warning" />
          </div>

          {gamif && <GamificationPanel data={gamif} loading={gamifLoading} compact />}
        </div>
      )}

      {/* ── Tab: Publicar Viaje ── */}
      {tab === "publicar" && (
        <div className="rounded-2xl bg-(--bg-secondary) border border-(--border) overflow-hidden">
          <div className="bg-linear-to-r from-(--accent-600)/10 to-(--violet-500)/5 border-b border-(--border) p-6 flex items-center gap-3">
            <Plus className="h-5 w-5 text-(--accent-400)" />
            <h2 className="text-lg font-bold text-(--text)">Publicar Nuevo Viaje</h2>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Vehículo */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-(--text)">Vehículo</label>
              {vehiculos.length === 0 ? (
                <p className="text-sm text-(--warning) p-3 rounded-lg bg-(--warning)/10 border border-(--warning)/30">
                  No tienes vehículos registrados.{" "}
                  <a href="/dashboard/conductor/vehiculo" className="underline font-semibold">Regístralo aquí</a>.
                </p>
              ) : (
                <div className="relative">
                  <select
                    value={selectedVehiculo ?? ""}
                    onChange={(e) => setSelectedVehiculo(Number(e.target.value))}
                    className={`${inputClass} pr-10 appearance-none`}
                  >
                    {vehiculos.map((v) => (
                      <option key={v.id_vehiculo} value={v.id_vehiculo}>
                        {v.marca ? `${v.marca} ` : ""}{v.modelo} — {v.placa}
                        {v.capacidad ? ` (${v.capacidad} cupos)` : ""}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--text-muted) pointer-events-none" />
                </div>
              )}
            </div>

            {/* Origen / Destino — autocomplete con geocodificación */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <PlaceAutocomplete
                label="Origen"
                placeholder="Ej: El Poblado, Medellín"
                value={formOrigen}
                onSelect={setFormOrigen}
                tone="var(--accent-500)"
              />
              <PlaceAutocomplete
                label="Destino"
                placeholder="Ej: Terminal Salitre, Bogotá"
                value={formDestino}
                onSelect={setFormDestino}
                tone="var(--violet-500)"
              />
            </div>

            {/* Mapa interactivo — clic para colocar, arrastrar para precisar */}
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-(--text)">Ubicación en el mapa</label>
              <TripMapPicker
                origen={formOrigen}
                destino={formDestino}
                onOrigenChange={setFormOrigen}
                onDestinoChange={setFormDestino}
              />
            </div>

            {/* Fecha / Hora */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-(--text)">Día de Salida</label>
                <select name="dia" value={formData.dia} onChange={handleInputChange} required className={`${inputClass} appearance-none`}>
                  <option value="">Día</option>
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-(--text)">Mes de Salida</label>
                <select name="mes" value={formData.mes} onChange={handleInputChange} required className={`${inputClass} appearance-none`}>
                  <option value="">Mes</option>
                  {MESES.map((m, i) => (
                    <option key={m} value={i + 1}>{m}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2 col-span-2 sm:col-span-1">
                <label className="block text-sm font-semibold text-(--text)">Hora de Salida</label>
                <input type="time" name="time" value={formData.time} onChange={handleInputChange} className={inputClass} />
              </div>
            </div>

            {/* Precio / Cupos */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-(--text)">Precio por Cupo (COP)</label>
                <input type="number" name="price" placeholder="Ej: 8000" value={formData.price} onChange={handleInputChange} required className={inputClass} />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-(--text)">Número de Cupos</label>
                <input
                  type="number"
                  name="seats"
                  placeholder={`Hasta ${vehiculos.find((v) => v.id_vehiculo === selectedVehiculo)?.capacidad ?? 4}`}
                  value={formData.seats}
                  onChange={handleInputChange}
                  min="1"
                  max={vehiculos.find((v) => v.id_vehiculo === selectedVehiculo)?.capacidad ?? 7}
                  className={inputClass}
                />
                <p className="text-xs text-(--text-muted)">
                  Máximo según tu vehículo: {vehiculos.find((v) => v.id_vehiculo === selectedVehiculo)?.capacidad ?? "—"} cupos.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <PremiumButton type="submit" disabled={submitLoading || vehiculos.length === 0} loading={submitLoading} icon={!submitLoading && <Plus className="h-5 w-5" />} variant="primary">
                {submitLoading ? "Publicando..." : "Publicar Viaje"}
              </PremiumButton>
              <PremiumButton type="button" onClick={resetForm} icon={<RotateCcw className="h-5 w-5" />} variant="secondary">
                Limpiar
              </PremiumButton>
            </div>
          </form>
        </div>
      )}

      {/* ── Tab: Mis Viajes ── */}
      {tab === "viajes" && (
        <div className="rounded-2xl bg-(--bg-secondary) border border-(--border) overflow-hidden">
          <div className="bg-linear-to-r from-(--accent-600)/10 to-(--violet-500)/5 border-b border-(--border) p-6 flex items-center gap-3">
            <Truck className="h-5 w-5 text-(--accent-400)" />
            <h2 className="text-lg font-bold text-(--text)">Mis Viajes Publicados</h2>
          </div>
          {misTrips.length === 0 ? (
            <div className="p-8 text-center">
              <Truck className="h-10 w-10 text-(--text-subtle) mx-auto mb-3" />
              <p className="font-semibold text-(--text-secondary) mb-1">Aún no has publicado viajes</p>
              <p className="text-sm text-(--text-muted) mb-4">Ve a la pestaña &quot;Publicar Viaje&quot; para crear tu primer viaje.</p>
              <button onClick={() => setTab("publicar")}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-(--accent-600) text-white text-sm font-semibold hover:bg-(--accent-500) transition-colors">
                <Plus className="h-4 w-4" /> Publicar ahora
              </button>
            </div>
          ) : (
            <div className="divide-y divide-(--border)">
              {misTrips.map((t) => (
                <div key={t.id_viaje} className="p-5 hover:bg-(--bg-tertiary) transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-(--text)">{t.origen} → {t.destino}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          t.estado_nombre?.toLowerCase().includes("publicado")
                            ? "bg-(--success)/20 text-(--success)"
                            : "bg-(--border) text-(--text-subtle)"
                        }`}>● {t.estado_nombre || "Publicado"}</span>
                      </div>
                      <p className="text-sm text-(--text-secondary)">
                        {t.fecha_inicio ? new Date(t.fecha_inicio).toLocaleDateString("es-CO", { day: "2-digit", month: "short" }) : "—"}
                        {" · "}${Number(t.precio).toLocaleString("es-CO")}
                        {" · "}{t.cupos_disponibles} cupos libres
                      </p>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        t.pasajeros_confirmados > 0 ? "bg-(--success)/15 text-(--success)" : "bg-(--border) text-(--text-subtle)"
                      }`}>
                        <Users className="h-3 w-3" />
                        {t.pasajeros_confirmados} pasajero{t.pasajeros_confirmados !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteTrip(t.id_viaje)}
                      title="Cancelar viaje"
                      className="p-2 rounded-lg bg-(--danger)/10 text-(--danger) hover:bg-(--danger)/20 transition-all shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Editar Perfil */}
      <Modal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} title="Editar Perfil" size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-(--text) mb-2">Nombre</label>
            <input type="text" value={editedName} onChange={(e) => setEditedName(e.target.value)}
              className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-(--text) mb-2">Número de Celular</label>
            <input type="tel" value={editedPhone} onChange={(e) => setEditedPhone(e.target.value)} placeholder="+57 312 4567890"
              className={inputClass} />
          </div>
          <div className="flex gap-3 pt-4">
            <PremiumButton onClick={() => setIsProfileModalOpen(false)} icon={<X className="h-5 w-5" />} variant="danger">Cancelar</PremiumButton>
            <PremiumButton onClick={handleSaveProfile} disabled={submitLoading} loading={submitLoading} icon={!submitLoading && <Save className="h-5 w-5" />} variant="success">
              {submitLoading ? "Guardando..." : "Guardar Cambios"}
            </PremiumButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
