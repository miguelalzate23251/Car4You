"use client";

import { useState, useEffect } from "react";
import { User, Save, Star, Truck, CheckCircle2, AlertCircle } from "lucide-react";
import PremiumButton from "@/components/PremiumButton";

interface ConductorPerfil {
  id_usuario: number;
  nombre: string;
  correo: string;
  telefono: string;
  calificacion_promedio: number;
  total_viajes: number;
  pasajeros_transportados: number;
}

export default function PerfilConductorPage() {
  const [perfil, setPerfil] = useState<ConductorPerfil | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [notice, setNotice] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const meRes = await fetch("/api/me", { credentials: "include" });
        const meData = await meRes.json();
        if (!meRes.ok || !meData?.data?.userId) return;
        const uid = String(meData.data.userId);
        setUserId(uid);
        const res = await fetch(`/api/conductor/perfil/${uid}`, { credentials: "include" });
        const data = await res.json();
        if (res.ok && data?.success && data.data) {
          const p = data.data as ConductorPerfil;
          setPerfil(p);
          setNombre(p.nombre || "");
          setTelefono(p.telefono || "");
        }
      } catch (err) {
        console.error("Error loading conductor perfil:", err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleSave = async () => {
    if (!userId) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/conductor/perfil/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nombre: nombre || null, telefono: telefono || null }),
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setPerfil((prev) => prev ? { ...prev, nombre, telefono } : prev);
        setNotice({ tipo: "ok", texto: "Perfil actualizado correctamente" });
      } else {
        setNotice({ tipo: "error", texto: data?.message || "Error al actualizar" });
      }
    } catch {
      setNotice({ tipo: "error", texto: "Error de conexión" });
    } finally {
      setSaving(false);
      setTimeout(() => setNotice(null), 4000);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="h-10 w-10 rounded-full border-4 border-(--accent-500) border-t-transparent animate-spin" />
        <p className="text-sm text-(--text-secondary)">Cargando perfil…</p>
      </div>
    );
  }

  if (!perfil) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <AlertCircle className="h-10 w-10 text-(--warning)" />
        <p className="text-(--warning) font-semibold">No se pudo cargar el perfil</p>
      </div>
    );
  }

  const stats = [
    { label: "Calificación",  value: `${Number(perfil.calificacion_promedio || 0).toFixed(1)} ★`, icon: Star,  bg: "bg-yellow-400/15",          text: "text-yellow-400"         },
    { label: "Viajes",        value: perfil.total_viajes,                                          icon: Truck, bg: "bg-(--accent-600)/15",       text: "text-(--accent-400)"     },
    { label: "Pasajeros",     value: perfil.pasajeros_transportados,                               icon: User,  bg: "bg-(--violet-500)/15",       text: "text-(--violet-400)"     },
  ];

  return (
    <div className="space-y-8 max-w-3xl reveal">
      {/* Header */}
      <div className="space-y-1">
        <p className="section-eyebrow">Mi cuenta</p>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
            className="text-3xl font-bold text-(--text)">
          Perfil
        </h1>
        <p className="text-sm text-(--text-secondary)">Gestiona tu información como conductor.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {stats.map((s, i) => (
          <div key={s.label}
            className={`card-interactive reveal-${i + 1} rounded-2xl bg-(--bg-secondary) border border-(--border) p-5 flex items-center gap-4`}>
            <div className={`p-3 rounded-xl ${s.bg} shrink-0`}>
              <s.icon className={`h-5 w-5 ${s.text}`} />
            </div>
            <div>
              <p className="text-xs text-(--text-secondary) uppercase tracking-wider font-semibold">{s.label}</p>
              <p className="stat-number text-2xl font-bold text-(--text)">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Notice */}
      {notice && (
        <div role={notice.tipo === "error" ? "alert" : "status"}
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm font-semibold animate-fade-in ${
            notice.tipo === "ok"
              ? "border-(--success)/30 bg-(--success)/8 text-(--success)"
              : "border-(--danger)/30  bg-(--danger)/8  text-(--danger)"
          }`}>
          {notice.tipo === "ok"
            ? <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
            : <AlertCircle  className="h-4 w-4 mt-0.5 shrink-0" />}
          {notice.texto}
        </div>
      )}

      {/* Form */}
      <div className="card-interactive rounded-2xl bg-(--bg-secondary) border border-(--border) overflow-hidden">
        <div className="px-6 py-4 border-b border-(--border)/60 bg-linear-to-r from-(--accent-600)/8 to-transparent flex items-center gap-3">
          <div className="p-2 rounded-lg bg-(--accent-600)/20">
            <User className="h-4 w-4 text-(--accent-400)" />
          </div>
          <h2 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
              className="font-bold text-(--text)">
            Datos de Contacto
          </h2>
        </div>
        <div className="p-6 space-y-5">
          {/* Nombre */}
          <div className="input-float">
            <input id="nombre" type="text" value={nombre}
              onChange={(e) => setNombre(e.target.value)} placeholder=" " />
            <label htmlFor="nombre">Nombre completo</label>
          </div>

          {/* Correo (read-only) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-(--text-subtle) uppercase tracking-wider">
              Correo electrónico
            </label>
            <div className="px-4 py-3 rounded-xl border border-(--border) bg-(--bg-tertiary) text-(--text-secondary) text-sm select-all">
              {perfil.correo}
            </div>
            <p className="text-xs text-(--text-subtle)">El correo no se puede cambiar.</p>
          </div>

          {/* Teléfono */}
          <div className="input-float">
            <input id="telefono" type="tel" value={telefono}
              onChange={(e) => setTelefono(e.target.value)} placeholder=" " />
            <label htmlFor="telefono">Número de celular</label>
          </div>
          <p className="text-xs text-(--text-subtle) -mt-3">Visible para pasajeros al confirmar reserva.</p>

          <div className="pt-1">
            <PremiumButton onClick={handleSave} disabled={saving} loading={saving}
              icon={!saving ? <Save className="h-4 w-4" /> : undefined} variant="success" size="md">
              {saving ? "Guardando…" : "Guardar cambios"}
            </PremiumButton>
          </div>
        </div>
      </div>
    </div>
  );
}
