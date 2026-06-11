"use client";

import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import { useGamificacion } from "@/hooks/useGamificacion";
import GamificationPanel from "@/components/GamificationPanel";

/**
 * Vista de "Mis logros" compartida por conductor y pasajero.
 * Solo cambia el texto descriptivo según el rol.
 */
export default function LogrosView({ descripcion }: { descripcion: string }) {
  const [userId, setUserId] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/me", { credentials: "include" });
        const data = await res.json();
        if (res.ok && data?.data?.userId) setUserId(parseInt(String(data.data.userId), 10));
      } catch {
        /* no-op */
      }
    })();
  }, []);

  const { data, loading } = useGamificacion(userId);

  return (
    <div className="space-y-6">
      <div className="reveal">
        <span className="section-eyebrow mb-2">Recompensas</span>
        <h1 className="flex items-center gap-2 text-2xl sm:text-3xl font-bold text-(--text) m-0" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.035em" }}>
          <Trophy className="h-7 w-7 text-(--accent-400)" /> Mis logros
        </h1>
        <p className="text-sm text-(--text-secondary) mt-1">{descripcion}</p>
      </div>

      <GamificationPanel data={data} loading={loading} />
    </div>
  );
}
