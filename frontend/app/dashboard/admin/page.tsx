"use client";
import React, { useEffect, useState } from "react";
import { Users, MapPin, DollarSign, BarChart2, Activity, Car } from "lucide-react";
import StatCard from "@/components/StatCard";
import Badge from "@/components/Badge";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

interface UsuarioAPI {
  id_usuario: number;
  nombre: string;
  correo: string;
  id_tipo_rol?: number;
  rol?: string;
  activo?: number | boolean;
}

interface ViajeAPI {
  id_viaje: number;
  conductor?: string;
  origen?: string;
  destino?: string;
  precio?: number;
  fecha_inicio?: string;
  estado?: string;
}

export default function AdminMetricsPage() {
  const [usuarios, setUsuarios] = useState<UsuarioAPI[]>([]);
  const [viajes, setViajes] = useState<ViajeAPI[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [uRes, vRes] = await Promise.all([
          fetch(`${BACKEND_URL}/api/admin/usuarios`, { credentials: "include" }),
          fetch(`${BACKEND_URL}/api/admin/viajes`,   { credentials: "include" }),
        ]);
        const uData = await uRes.json();
        const vData = await vRes.json();
        setUsuarios(Array.isArray(uData.data) ? uData.data : []);
        setViajes(Array.isArray(vData.data) ? vData.data : []);
      } catch (err) {
        console.error("Error loading admin metrics:", err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const totalUsers    = usuarios.length;
  const totalViajes   = viajes.length;
  const conductores   = usuarios.filter((u) => u.id_tipo_rol === 2 || u.rol === "conductor").length;
  const viajesActivos = viajes.filter((v) =>
    ["activo", "ACTIVO", "en_curso", "EN_CURSO", "publicado", "PUBLICADO"].includes(String(v.estado ?? ""))
  ).length;
  const ingresoTotal  = viajes.reduce((acc, v) => acc + Number(v.precio ?? 0), 0);

  const recientes = [...viajes].slice(-4).reverse();

  const status: { label: string; state: "ok" | "warn" }[] = [
    { label: "API Status",        state: "ok"  },
    { label: "Base de Datos",     state: "ok"  },
    { label: "Autenticación JWT", state: "ok"  },
    { label: "Notificaciones",    state: "warn" },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="reveal">
        <span className="section-eyebrow mb-2">Panel de administración</span>
        <h1
          className="text-2xl sm:text-3xl font-bold text-(--text) m-0"
          style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.035em" }}
        >
          Métricas globales
        </h1>
        <p className="text-(--text-muted) mt-2 m-0">
          Resumen en tiempo real del estado de la plataforma Car4You.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard index={0} label="Usuarios totales" value={totalUsers}   icon={<Users    className="h-5 w-5" />} tone="accent"  hint="Registrados en plataforma" loading={isLoading} />
        <StatCard index={1} label="Viajes totales"   value={totalViajes}  icon={<MapPin   className="h-5 w-5" />} tone="violet"  hint="Publicados hasta hoy"      loading={isLoading} />
        <StatCard index={2} label="Ingreso estimado" value={`$${(ingresoTotal / 1000).toFixed(1)}K`} icon={<DollarSign className="h-5 w-5" />} tone="success" hint="Suma de precios de viajes"  loading={isLoading} />
        <StatCard index={3} label="Conductores"      value={conductores}  icon={<Car      className="h-5 w-5" />} tone="info"    hint="Registrados como conductor" loading={isLoading} />
      </div>

      {/* Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        {/* Recent Trips */}
        <div className="card-interactive reveal reveal-2 p-6">
          <h3
            className="text-lg font-semibold text-(--text) mb-5 m-0"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
          >
            Viajes recientes
          </h3>
          {isLoading ? (
            <div className="space-y-2.5">
              {[1,2,3,4].map((i) => (
                <div key={i} className="h-14 rounded-xl bg-(--bg-tertiary)/60 animate-pulse" />
              ))}
            </div>
          ) : recientes.length === 0 ? (
            <p className="text-sm text-(--text-muted) py-4 text-center">No hay viajes registrados.</p>
          ) : (
            <div className="space-y-2.5">
              {recientes.map((v) => (
                <div
                  key={v.id_viaje}
                  className="flex items-center justify-between p-3 rounded-xl bg-(--bg-tertiary)/60 hover:bg-(--bg-tertiary) transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        ["activo","ACTIVO","en_curso","EN_CURSO","publicado","PUBLICADO"].includes(String(v.estado ?? ""))
                          ? "bg-(--success)"
                          : "bg-(--text-muted)"
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm text-(--text) font-medium m-0 truncate">
                        {v.origen ?? "—"} → {v.destino ?? "—"}
                      </p>
                      <p className="text-xs text-(--text-muted) m-0 truncate">
                        {v.conductor ?? "Conductor"}{v.precio ? ` · $${Number(v.precio).toLocaleString("es-CO")}` : ""}
                      </p>
                    </div>
                  </div>
                  <Badge variant={
                    ["activo","ACTIVO","publicado","PUBLICADO"].includes(String(v.estado ?? "")) ? "success" :
                    ["en_curso","EN_CURSO"].includes(String(v.estado ?? "")) ? "info" : "neutral"
                  }>
                    {v.estado ?? "—"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Platform Status */}
        <div className="card-interactive reveal reveal-3 p-6">
          <h3
            className="text-lg font-semibold text-(--text) mb-5 m-0 flex items-center gap-2"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
          >
            <Activity className="h-4 w-4 text-(--accent-400)" />
            Estado de plataforma
          </h3>
          <div className="space-y-3.5">
            {status.map((s) => (
              <div key={s.label} className="flex items-center justify-between">
                <span className="text-sm text-(--text-muted)">{s.label}</span>
                {s.state === "ok" ? (
                  <Badge variant="success" dot>Operativo</Badge>
                ) : (
                  <Badge variant="warning" dot>Revisar</Badge>
                )}
              </div>
            ))}
            <div className="pt-2 border-t border-(--border)">
              <div className="flex items-center justify-between">
                <span className="text-sm text-(--text-muted)">Viajes activos</span>
                <span className="text-sm font-semibold text-(--text)">{isLoading ? "…" : viajesActivos}</span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm text-(--text-muted)">Usuarios registrados</span>
                <span className="text-sm font-semibold text-(--text)">{isLoading ? "…" : totalUsers}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
