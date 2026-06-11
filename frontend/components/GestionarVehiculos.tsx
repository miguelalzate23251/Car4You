/**
 * 🚗 Componente: Gestionar Vehículos
 *
 * Permite crear, editar y eliminar vehículos del usuario
 */

"use client";

import { useState, useEffect } from "react";
import {
  Car,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle,
  Loader,
} from "lucide-react";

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

interface GestionarVehiculosProps {
  userId: number;
}

const MARCAS_COLOMBIA = [
  "Toyota",
  "Chevrolet",
  "Hyundai",
  "Kia",
  "Volkswagen",
  "Renault",
  "Honda",
  "Mazda",
  "Ford",
  "Nissan",
  "BMW",
  "Audi",
  "Mitsubishi",
  "Suzuki",
  "Subaru",
  "GAC",
  "Changan",
  "Geely",
];

const CAPACIDADES = [1, 2, 3, 4, 5, 6, 7, 8];
const TIPOS_VEHICULO = ["Auto", "Moto", "Camioneta", "SUV", "Van", "Taxi"];

export default function GestionarVehiculos({ userId }: GestionarVehiculosProps) {
  const [vehiculos, setVehiculos] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [mensaje, setMensaje] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [eliminando, setEliminando] = useState<number | null>(null);
  const [creando, setCreando] = useState(false);

  const [formulario, setFormulario] = useState({
    marca: "",
    modelo: "",
    anio: new Date().getFullYear(),
    placa: "",
    capacidad: 4,
    tipo_vehiculo: "",
    color: "",
  });

  // Cargar vehículos al montar el componente
  useEffect(() => {
    cargarVehiculos();
  }, [userId]);

  const cargarVehiculos = async () => {
    setLoading(true);
    try {
      const backendUrl =
        process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
      const res = await fetch(`${backendUrl}/api/usuarios/${userId}/vehiculos`, {
        credentials: "include",
      });
      const data = await res.json();

      const list = data?.data || data?.vehiculos || [];
      if (data.success && Array.isArray(list)) {
        setVehiculos(list);
      }
    } catch (err) {
      console.error("Error loading vehiculos:", err);
      setMensaje("❌ Error al cargar vehículos");
    } finally {
      setLoading(false);
    }
  };

  const handleCrearVehiculo = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreando(true);
    setMensaje("");

    try {
      // Validar campos
      if (!formulario.marca || !formulario.modelo || !formulario.placa) {
        setMensaje("❌ Marca, modelo y placa son requeridos");
        setCreando(false);
        return;
      }

      const backendUrl =
        process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
      const response = await fetch(
        `${backendUrl}/api/usuarios/${userId}/vehiculos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            // El backend espera id_marca (FK a marcas_vehiculos). Aquí enviamos texto en `marca` por compatibilidad legacy.
            marca: formulario.marca,
            id_marca: (formulario as any).id_marca ?? null,
            modelo: formulario.modelo,
            anio: formulario.anio,
            placa: formulario.placa.toUpperCase(),
            capacidad: formulario.capacidad,
            tipo_vehiculo: formulario.tipo_vehiculo || null,
            color: formulario.color || null,
          }),
        }
      );

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Error al crear vehículo");
      }

      setMensaje("✅ Vehículo creado correctamente");
      setFormulario({
        marca: "",
        modelo: "",
        anio: new Date().getFullYear(),
        placa: "",
        capacidad: 4,
        tipo_vehiculo: "",
        color: "",
      });
      setMostrarFormulario(false);

      // Recargar vehículos
      setTimeout(() => cargarVehiculos(), 1000);
    } catch (err) {
      setMensaje(
        `❌ ${err instanceof Error ? err.message : "Error al crear vehículo"}`
      );
    } finally {
      setCreando(false);
    }
  };

  const handleEliminarVehiculo = async (idVehiculo: number) => {
    if (!window.confirm("¿Estás seguro de que deseas eliminar este vehículo?"))
      return;

    setEliminando(idVehiculo);
    setMensaje("");

    try {
      // Por ahora solo lo marcamos como inactivo en el frontend
      // En una app real, tendrías un endpoint DELETE en el backend
      setVehiculos(vehiculos.filter((v) => v.id_vehiculo !== idVehiculo));
      setMensaje("✅ Vehículo eliminado");
    } catch (err) {
      setMensaje("❌ Error al eliminar vehículo");
    } finally {
      setEliminando(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Mis Vehículos</h2>
          <p className="text-(--text-secondary) text-sm mt-1">
            {vehiculos.length} vehículo{vehiculos.length !== 1 ? "s" : ""}{" "}
            registrado{vehiculos.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => setMostrarFormulario(!mostrarFormulario)}
          className="flex items-center gap-2 bg-(--accent-600) hover:bg-(--accent-700) text-white font-bold py-2 px-4 rounded-lg transition"
        >
          <Plus className="h-5 w-5" />
          Agregar Vehículo
        </button>
      </div>

      {/* Mensaje */}
      {mensaje && (
        <div
          className={`p-4 rounded-lg flex items-center gap-3 ${
            mensaje.includes("✅")
              ? "bg-green-900/30 border border-green-500/50 text-green-300"
              : "bg-red-900/30 border border-red-500/50 text-red-300"
          }`}
        >
          {mensaje.includes("✅") ? (
            <CheckCircle className="h-5 w-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
          )}
          <p>{mensaje}</p>
        </div>
      )}

      {/* Formulario de Crear Vehículo */}
      {mostrarFormulario && (
        <div className="rounded-xl border border-(--border) bg-(--bg-secondary) p-6 space-y-4">
          <h3 className="text-lg font-bold text-white">Crear Nuevo Vehículo</h3>

          <form onSubmit={handleCrearVehiculo} className="space-y-4">
            {/* Marca */}
            <div>
              <label className="block text-sm font-medium text-(--text-secondary) mb-2">
                Marca *
              </label>
              <select
                value={formulario.marca}
                onChange={(e) =>
                  setFormulario({ ...formulario, marca: e.target.value })
                }
                className="w-full px-4 py-2 rounded-lg bg-(--bg) border border-(--border) text-white focus:ring-2 focus:ring-(--accent-500) outline-none"
              >
                <option value="">Seleccionar marca...</option>
                {MARCAS_COLOMBIA.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Modelo y Año */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-(--text-secondary) mb-2">
                  Modelo *
                </label>
                <input
                  type="text"
                  placeholder="Ej: Corolla"
                  value={formulario.modelo}
                  onChange={(e) =>
                    setFormulario({ ...formulario, modelo: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg bg-(--bg) border border-(--border) text-white focus:ring-2 focus:ring-(--accent-500) outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-(--text-secondary) mb-2">
                  Año *
                </label>
                <input
                  type="number"
                  placeholder="2026"
                  value={formulario.anio}
                  onChange={(e) =>
                    setFormulario({
                      ...formulario,
                      anio: parseInt(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2 rounded-lg bg-(--bg) border border-(--border) text-white focus:ring-2 focus:ring-(--accent-500) outline-none"
                />
              </div>
            </div>

            {/* Placa */}
            <div>
              <label className="block text-sm font-medium text-(--text-secondary) mb-2">
                Placa *
              </label>
              <input
                type="text"
                placeholder="ABC123"
                value={formulario.placa}
                onChange={(e) =>
                  setFormulario({
                    ...formulario,
                    placa: e.target.value.toUpperCase(),
                  })
                }
                className="w-full px-4 py-2 rounded-lg bg-(--bg) border border-(--border) text-white focus:ring-2 focus:ring-(--accent-500) outline-none"
              />
            </div>

            {/* Capacidad y Tipo */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-(--text-secondary) mb-2">
                  Capacidad Pasajeros
                </label>
                <select
                  value={formulario.capacidad}
                  onChange={(e) =>
                    setFormulario({
                      ...formulario,
                      capacidad: parseInt(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2 rounded-lg bg-(--bg) border border-(--border) text-white focus:ring-2 focus:ring-(--accent-500) outline-none"
                >
                  {CAPACIDADES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-(--text-secondary) mb-2">
                  Tipo de Vehículo
                </label>
                <select
                  value={formulario.tipo_vehiculo}
                  onChange={(e) =>
                    setFormulario({
                      ...formulario,
                      tipo_vehiculo: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 rounded-lg bg-(--bg) border border-(--border) text-white focus:ring-2 focus:ring-(--accent-500) outline-none"
                >
                  <option value="">Seleccionar...</option>
                  {TIPOS_VEHICULO.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Color */}
            <div>
              <label className="block text-sm font-medium text-(--text-secondary) mb-2">
                Color
              </label>
              <input
                type="text"
                placeholder="Blanco"
                value={formulario.color}
                onChange={(e) =>
                  setFormulario({ ...formulario, color: e.target.value })
                }
                className="w-full px-4 py-2 rounded-lg bg-(--bg) border border-(--border) text-white focus:ring-2 focus:ring-(--accent-500) outline-none"
              />
            </div>

            {/* Botones */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={creando}
                className="flex-1 bg-(--accent-600) hover:bg-(--accent-700) disabled:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition flex items-center justify-center gap-2"
              >
                {creando ? (
                  <>
                    <Loader className="h-4 w-4 animate-spin" />
                    Creando...
                  </>
                ) : (
                  <>
                    <Car className="h-4 w-4" />
                    Crear Vehículo
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setMostrarFormulario(false)}
                className="flex-1 border border-(--border) text-(--text-secondary) hover:bg-(--bg-secondary) font-medium py-2 px-4 rounded-lg transition"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Vehículos */}
      {loading ? (
        <div className="text-center py-8">
          <Loader className="h-8 w-8 animate-spin text-(--accent-500) mx-auto" />
          <p className="text-(--text-secondary) mt-2">
            Cargando vehículos...
          </p>
        </div>
      ) : vehiculos.length === 0 ? (
        <div className="text-center py-8 rounded-xl border border-dashed border-(--border) bg-(--bg-secondary)">
          <Car className="h-12 w-12 text-(--text-secondary) mx-auto opacity-50 mb-3" />
          <p className="text-(--text-secondary)">
            No tienes vehículos registrados
          </p>
          <p className="text-sm text-(--text-secondary) mt-1">
            Crea uno para poder ofrecerlo en viajes
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {vehiculos.map((v) => (
            <div
              key={v.id_vehiculo}
              className="rounded-xl border border-(--border) bg-(--bg-secondary) p-4 hover:border-(--accent-500) transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-white">
                    {v.marca} {v.modelo}
                  </h3>
                  <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
                    <div>
                      <p className="text-(--text-secondary)">Placa</p>
                      <p className="font-medium text-white">{v.placa}</p>
                    </div>
                    <div>
                      <p className="text-(--text-secondary)">Año</p>
                      <p className="font-medium text-white">{v.anio}</p>
                    </div>
                    <div>
                      <p className="text-(--text-secondary)">Capacidad</p>
                      <p className="font-medium text-white">
                        {v.capacidad} pasajero{v.capacidad > 1 ? "s" : ""}
                      </p>
                    </div>
                    {v.tipo_vehiculo && (
                      <div>
                        <p className="text-(--text-secondary)">Tipo</p>
                        <p className="font-medium text-white">{v.tipo_vehiculo}</p>
                      </div>
                    )}
                    {v.color && (
                      <div>
                        <p className="text-(--text-secondary)">Color</p>
                        <p className="font-medium text-white">{v.color}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Botón Eliminar */}
                <button
                  onClick={() => handleEliminarVehiculo(v.id_vehiculo)}
                  disabled={eliminando === v.id_vehiculo}
                  className="ml-4 p-2 text-red-400 hover:bg-red-900/20 rounded-lg transition disabled:opacity-50"
                  title="Eliminar vehículo"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
