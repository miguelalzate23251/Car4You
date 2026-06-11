"use client";

import React, { useState, useEffect } from "react";
import { User, Car, FileText, Save, CheckCircle2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import CambioRolForm from "@/components/CambioRolForm";
import MiSolicitudCambioRol from "@/components/MiSolicitudCambioRol";
import GestionarVehiculos from "@/components/GestionarVehiculos";
import PremiumButton from "@/components/PremiumButton";

interface UserData {
  id_usuario?: number;
  nombre: string;
  correo: string;
  telefono?: string;
}

const TABS = [
  { key: "datos",    label: "Datos Personales",     icon: User     },
  { key: "vehiculos",label: "Mis Vehículos",         icon: Car      },
  { key: "rol",      label: "Cambiar Rol",           icon: FileText },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function PerfilPage() {
  const router = useRouter();
  const [userData, setUserData] = useState<UserData>({ nombre: "", correo: "", telefono: "" });
  const [userId, setUserId] = useState<number>(0);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("datos");

  useEffect(() => {
    const init = async () => {
      try {
        const meRes = await fetch("/api/me", { credentials: "include" });
        const meData = await meRes.json();
        if (!meRes.ok || !meData?.data) { router.push("/login"); return; }
        const uid = parseInt(String(meData.data.userId), 10);
        if (!Number.isFinite(uid)) { router.push("/login"); return; }
        setUserId(uid);

        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
        const res = await fetch(`${backendUrl}/api/pasajero/perfil/${uid}`, { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          if (data?.success && data?.data) {
            const d = data.data;
            setUserData({ id_usuario: d.id_usuario, nombre: d.nombre ?? "", correo: d.correo ?? "", telefono: d.telefono ?? "" });
          }
        }
      } catch (err) {
        console.error("Error loading profile:", err);
      } finally {
        setSessionLoading(false);
      }
    };
    init();
  }, [router]);

  const handleSaveProfile = async () => {
    setSaving(true);
    setNotice(null);
    try {
      if (!userData.nombre || !userData.correo) {
        setNotice({ tipo: "error", texto: "Nombre y correo son requeridos" });
        return;
      }
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
      const response = await fetch(`${backendUrl}/api/pasajero/perfil/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nombre: userData.nombre || null, telefono: userData.telefono || null }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.message || "Error al actualizar perfil");
      setNotice({ tipo: "ok", texto: "Perfil actualizado correctamente" });
      setTimeout(() => setNotice(null), 4000);
    } catch (err) {
      setNotice({ tipo: "error", texto: err instanceof Error ? err.message : "Error al actualizar perfil" });
    } finally {
      setSaving(false);
    }
  };

  if (sessionLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="h-10 w-10 rounded-full border-4 border-(--accent-500) border-t-transparent animate-spin" />
        <p className="text-sm text-(--text-secondary)">Cargando tu perfil…</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl reveal">
      {/* ── Page header ── */}
      <div className="space-y-1">
        <p className="section-eyebrow">Mi cuenta</p>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
            className="text-3xl font-bold text-(--text)">
          Perfil
        </h1>
        <p className="text-sm text-(--text-secondary)">
          Gestiona tu información personal y configuración de rol.
        </p>
      </div>

      {/* ── Notice ── */}
      {notice && (
        <div role={notice.tipo === "error" ? "alert" : "status"}
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm font-semibold animate-fade-in ${
            notice.tipo === "ok"
              ? "border-(--success)/30 bg-(--success)/8 text-(--success)"
              : "border-(--danger)/30 bg-(--danger)/8 text-(--danger)"
          }`}>
          {notice.tipo === "ok"
            ? <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0" />
            : <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />}
          {notice.texto}
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="flex gap-1 p-1 rounded-xl bg-(--bg-tertiary) border border-(--border)">
        {TABS.map(({ key, label, icon: Icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              aria-pressed={active}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent-500) ${
                active
                  ? "bg-gradient-to-br from-(--accent-600) to-(--accent-500) text-white shadow-md shadow-(--accent-600)/30"
                  : "text-(--text-secondary) hover:text-(--text) hover:bg-(--bg-card)"
              }`}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          );
        })}
      </div>

      {/* ── Tab: Datos Personales ── */}
      {activeTab === "datos" && (
        <div className="card-interactive rounded-2xl border border-(--border) bg-(--bg-secondary) overflow-hidden">
          <div className="px-6 py-4 border-b border-(--border)/60 bg-gradient-to-r from-(--accent-600)/8 to-transparent flex items-center gap-3">
            <div className="p-2 rounded-lg bg-(--accent-600)/20">
              <User className="h-4 w-4 text-(--accent-400)" />
            </div>
            <h2 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
                className="text-base font-bold text-(--text)">
              Información Personal
            </h2>
          </div>

          <div className="p-6 space-y-5">
            {/* Nombre */}
            <div className="input-float">
              <input
                id="nombre"
                type="text"
                value={userData.nombre}
                onChange={(e) => setUserData({ ...userData, nombre: e.target.value })}
                placeholder=" "
                required
              />
              <label htmlFor="nombre">Nombre completo</label>
            </div>

            {/* Correo (read-only) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-(--text-subtle) uppercase tracking-wider">
                Correo electrónico
              </label>
              <div className="px-4 py-3 rounded-xl border border-(--border) bg-(--bg-tertiary) text-(--text-secondary) text-sm select-all">
                {userData.correo}
              </div>
              <p className="text-xs text-(--text-subtle)">El correo no se puede cambiar.</p>
            </div>

            {/* Teléfono */}
            <div className="input-float">
              <input
                id="telefono"
                type="tel"
                value={userData.telefono || ""}
                onChange={(e) => setUserData({ ...userData, telefono: e.target.value })}
                placeholder=" "
              />
              <label htmlFor="telefono">Teléfono (opcional)</label>
            </div>

            <div className="pt-2">
              <PremiumButton
                onClick={handleSaveProfile}
                disabled={saving}
                loading={saving}
                icon={!saving ? <Save className="h-4 w-4" /> : undefined}
                variant="success"
                size="md"
              >
                {saving ? "Guardando…" : "Guardar cambios"}
              </PremiumButton>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab: Vehículos ── */}
      {activeTab === "vehiculos" && (
        <div className="card-interactive rounded-2xl border border-(--border) bg-(--bg-secondary) overflow-hidden">
          <div className="px-6 py-4 border-b border-(--border)/60 bg-gradient-to-r from-(--accent-600)/8 to-transparent flex items-center gap-3">
            <div className="p-2 rounded-lg bg-(--accent-600)/20">
              <Car className="h-4 w-4 text-(--accent-400)" />
            </div>
            <h2 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
                className="text-base font-bold text-(--text)">
              Mis Vehículos
            </h2>
          </div>
          <div className="p-6">
            <GestionarVehiculos userId={userId} />
          </div>
        </div>
      )}

      {/* ── Tab: Cambiar Rol ── */}
      {activeTab === "rol" && (
        <div className="space-y-6">
          <div className="card-interactive rounded-2xl border border-(--border) bg-(--bg-secondary) overflow-hidden">
            <div className="px-6 py-4 border-b border-(--border)/60 bg-gradient-to-r from-(--violet-600)/8 to-transparent flex items-center gap-3">
              <div className="p-2 rounded-lg bg-(--violet-500)/20">
                <FileText className="h-4 w-4 text-(--violet-400)" />
              </div>
              <h2 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
                  className="text-base font-bold text-(--text)">
                Estado de tu Solicitud
              </h2>
            </div>
            <div className="p-6">
              <MiSolicitudCambioRol userId={userId} />
            </div>
          </div>

          <div className="card-interactive rounded-2xl border border-(--border) bg-(--bg-secondary) overflow-hidden">
            <div className="px-6 py-4 border-b border-(--border)/60 bg-gradient-to-r from-(--violet-600)/8 to-transparent flex items-center gap-3">
              <div className="p-2 rounded-lg bg-(--violet-500)/20">
                <Car className="h-4 w-4 text-(--violet-400)" />
              </div>
              <h2 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
                  className="text-base font-bold text-(--text)">
                Solicitar Cambio de Rol
              </h2>
            </div>
            <div className="p-6">
              <CambioRolForm
                userId={userId}
                currentVehicles={[]}
                onSuccess={() => {
                  setNotice({ tipo: "ok", texto: "Solicitud enviada correctamente" });
                  setTimeout(() => setNotice(null), 4000);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
