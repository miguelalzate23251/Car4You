"use client";
import React, { useEffect, useState } from "react";
import { FileText, BarChart3, TrendingUp, Users, Car, Wrench } from "lucide-react";
import StatCard from "@/components/StatCard";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

interface UsuarioAPI {
  id_usuario: number;
  id_tipo_rol?: number;
  rol?: string;
  activo?: number | boolean;
}

interface ViajeAPI {
  id_viaje: number;
  estado?: string;
  precio?: number;
}

const MODULES = [
  {
    icon: Users,
    title: "Reporte de Usuarios",
    desc: "Gráficos de registros por semana, tasa de retención y segmentación por rol (pasajero / conductor).",
  },
  {
    icon: TrendingUp,
    title: "Reporte de Viajes",
    desc: "Volumen de viajes publicados, completados y cancelados. Rutas más populares y picos de demanda.",
  },
  {
    icon: BarChart3,
    title: "Reporte de Ingresos",
    desc: "Ingresos estimados por período, tickets promedio y evolución mensual de transacciones.",
  },
  {
    icon: FileText,
    title: "Solicitudes de Rol",
    desc: "Historial de aprobaciones y rechazos de cambio de rol, con tiempos de respuesta promedio.",
  },
];

export default function ReportesPage() {
  const [usuarios, setUsuarios] = useState<UsuarioAPI[]>([]);
  const [viajes, setViajes]     = useState<ViajeAPI[]>([]);
  const [loading, setLoading]   = useState(true);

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
        setViajes(Array.isArray(vData.data)   ? vData.data : []);
      } catch {
        // datos vacíos si el backend no responde
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalUsers    = usuarios.length;
  const conductores   = usuarios.filter((u) => u.id_tipo_rol === 2 || u.rol === "conductor").length;
  const totalViajes   = viajes.length;
  const viajesActivos = viajes.filter((v) =>
    ["activo","ACTIVO","publicado","PUBLICADO","en_curso","EN_CURSO"].includes(String(v.estado ?? ""))
  ).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="reveal">
        <p className="section-eyebrow">Análisis</p>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
            className="text-3xl font-bold text-(--text) m-0">
          Reportes
        </h1>
        <p className="text-sm text-(--text-muted) mt-1 m-0">
          Estadísticas reales de la plataforma Car4You.
        </p>
      </div>

      {/* Stat cards reales */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4 reveal reveal-1">
        <StatCard index={0} label="Usuarios totales" value={totalUsers}    icon={<Users className="h-5 w-5" />} tone="accent"  hint="Registrados en plataforma" loading={loading} />
        <StatCard index={1} label="Conductores"      value={conductores}   icon={<Car   className="h-5 w-5" />} tone="violet"  hint="Con rol conductor"         loading={loading} />
        <StatCard index={2} label="Viajes totales"   value={totalViajes}   icon={<TrendingUp className="h-5 w-5" />} tone="success" hint="Publicados hasta hoy"   loading={loading} />
        <StatCard index={3} label="Viajes activos"   value={viajesActivos} icon={<BarChart3  className="h-5 w-5" />} tone="info"    hint="En curso o publicados"  loading={loading} />
      </div>

      {/* Banner en construcción */}
      <div className="reveal reveal-2 rounded-2xl border border-(--border) bg-(--bg-secondary) p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="p-3 rounded-xl bg-(--warning)/15 shrink-0">
          <Wrench className="h-6 w-6 text-(--warning)" />
        </div>
        <div className="flex-1 min-w-0">
          <p style={{ fontFamily: "var(--font-display)" }}
             className="font-bold text-(--text) m-0">
            Reportes detallados — en desarrollo
          </p>
          <p className="text-sm text-(--text-muted) mt-1 m-0">
            Los módulos de gráficos avanzados y exportación de datos se
            encuentran en construcción. Las métricas de arriba son datos reales de la base de datos.
          </p>
        </div>
        <div className="shrink-0 w-full sm:w-36">
          <div className="flex justify-between text-xs text-(--text-muted) mb-1">
            <span>Progreso</span>
            <span>40%</span>
          </div>
          <div className="h-1.5 rounded-full bg-(--bg-tertiary) overflow-hidden">
            <div className="h-full w-[40%] rounded-full bg-(--warning)" />
          </div>
        </div>
      </div>

      {/* Módulos de reportes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {MODULES.map((m, i) => (
          <div key={m.title}
            className={`card-interactive reveal-${i + 3} rounded-2xl bg-(--bg-secondary) border border-(--border) p-6 space-y-3`}>
            <div className="p-2.5 rounded-xl bg-(--accent-600)/15 w-fit">
              <m.icon className="h-5 w-5 text-(--accent-400)" />
            </div>
            <div>
              <p style={{ fontFamily: "var(--font-display)" }}
                 className="font-bold text-(--text) m-0">{m.title}</p>
              <p className="text-sm text-(--text-muted) mt-1 m-0">{m.desc}</p>
            </div>
            <span className="inline-block text-xs px-2.5 py-1 rounded-full bg-(--bg-tertiary) text-(--text-muted) border border-(--border) font-medium">
              En desarrollo
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
