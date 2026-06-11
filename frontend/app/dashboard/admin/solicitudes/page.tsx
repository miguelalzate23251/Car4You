"use client";

import React, { useEffect, useState } from "react";
import AdminCambioRolPanel from "@/components/AdminCambioRolPanel";

export default function SolicitudesPage() {
  const [adminId, setAdminId] = useState<number | null>(null);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch("/api/me", { credentials: "include" });
        const data = await response.json();
        if (data?.data?.userId) {
          setAdminId(typeof data.data.userId === "string" ? parseInt(data.data.userId, 10) : data.data.userId);
        }
      } catch (err) {
        console.error("Error fetching session:", err);
      }
    };

    fetchSession();
  }, []);

  return (
    <div className="space-y-8 reveal">
      <div className="space-y-1">
        <p className="section-eyebrow">Gestión</p>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
            className="text-3xl font-bold text-(--text)">
          Solicitudes de Rol
        </h1>
        <p className="text-sm text-(--text-secondary)">
          Revisa y gestiona las solicitudes de pasajeros que desean ser conductores.
        </p>
      </div>

      {adminId ? (
        <AdminCambioRolPanel adminId={adminId} />
      ) : (
        <div className="py-12 flex flex-col items-center gap-4">
          <div className="h-9 w-9 rounded-full border-4 border-(--accent-500) border-t-transparent animate-spin" />
          <p className="text-sm text-(--text-secondary)">Cargando…</p>
        </div>
      )}
    </div>
  );
}
