"use client";

import React, { useEffect, useState } from "react";
import { Truck, MapPin, Calendar, AlertCircle, Loader } from "lucide-react";

interface Viaje {
  id_viaje: number;
  conductor: string;
  origen: string;
  destino: string;
  precio: number;
  fecha_inicio: string;
  estado: string;
}

function formatFecha(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-CO", { day: "2-digit", month: "short" });
}

function formatHora(iso: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
}

function estadoBadge(estado: string) {
  const e = String(estado || "").toLowerCase();
  if (e.includes("publicado") || e.includes("activo")) return "bg-(--success)/20 text-(--success) border-(--success)/30";
  if (e.includes("cancel")) return "bg-(--danger)/20 text-(--danger) border-(--danger)/30";
  if (e.includes("finaliz") || e.includes("complet")) return "bg-(--violet-500)/20 text-(--violet-400) border-(--violet-500)/30";
  return "bg-(--warning)/20 text-(--warning) border-(--warning)/30";
}

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

export default function ViajesAdminPage() {
  const [viajes, setViajes] = useState<Viaje[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadViajes = async () => {
      try {
        const response = await fetch(`${BACKEND}/api/admin/viajes`, { credentials: "include" });
        const data = await response.json();

        if (data.success && Array.isArray(data.data)) {
          setViajes(data.data);
        } else {
          setError(data?.message || "Error al cargar viajes");
          setViajes([]);
        }
      } catch (err) {
        setError("Error de conexión con el servidor");
        console.error("Error loading viajes:", err);
        setViajes([]);
      } finally {
        setLoading(false);
      }
    };

    loadViajes();
  }, []);

  return (
    <div className="space-y-8 reveal">
      <div className="space-y-1">
        <p className="section-eyebrow">Plataforma</p>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
            className="text-3xl font-bold text-(--text)">
          Viajes
        </h1>
        <p className="text-sm text-(--text-secondary)">Administra todos los viajes registrados en la plataforma.</p>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-(--danger)/10 border border-(--danger)/30 text-(--danger)">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center">
          <Loader className="h-8 w-8 animate-spin text-(--accent-500) mx-auto" />
          <p className="text-(--text-secondary) mt-4">Cargando viajes...</p>
        </div>
      ) : viajes.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-(--border) bg-(--bg-secondary)">
          <div className="bg-gradient-to-r from-(--accent-600)/10 to-(--violet-500)/5 border-b border-(--border) px-6 py-4 flex items-center gap-2">
            <Truck className="h-5 w-5 text-(--accent-400)" />
            <h2 className="font-bold text-(--text)">Viajes ({viajes.length})</h2>
          </div>
          <div className="divide-y divide-(--border) overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-(--bg-tertiary)/50">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold text-(--text)">Conductor</th>
                  <th className="px-6 py-3 text-left font-semibold text-(--text)">Ruta</th>
                  <th className="px-6 py-3 text-left font-semibold text-(--text)">Fecha</th>
                  <th className="px-6 py-3 text-right font-semibold text-(--text)">Precio</th>
                  <th className="px-6 py-3 text-left font-semibold text-(--text)">Estado</th>
                </tr>
              </thead>
              <tbody>
                {viajes.map((v) => (
                  <tr key={v.id_viaje} className="hover:bg-(--bg-tertiary) transition-colors">
                    <td className="px-6 py-4 text-(--text)">{v.conductor}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-(--text-secondary)">
                        <MapPin className="h-3.5 w-3.5 text-(--accent-400) flex-shrink-0" />
                        <span className="font-medium">{v.origen} → {v.destino}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-(--text-secondary) text-xs">
                        <Calendar className="h-3 w-3" />
                        {formatFecha(v.fecha_inicio)} · {formatHora(v.fecha_inicio)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-bold text-(--accent-400)">${Number(v.precio).toLocaleString("es-CO")}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${estadoBadge(v.estado)}`}>
                        {v.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : !error ? (
        <div className="rounded-xl border-2 border-dashed border-(--border) bg-(--bg-secondary) p-12 text-center">
          <Truck className="h-12 w-12 text-(--text-subtle) mx-auto mb-4 opacity-50" />
          <p className="text-(--text) font-semibold text-lg">Sin viajes registrados</p>
          <p className="text-sm text-(--text-secondary) mt-1">Los viajes publicados aparecerán aquí.</p>
        </div>
      ) : null}
    </div>
  );
}
