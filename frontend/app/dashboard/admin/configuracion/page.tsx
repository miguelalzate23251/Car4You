"use client";

import { useState, useEffect } from "react";
import { Sun, Moon, LogOut, Shield, User } from "lucide-react";
import { logoutUser } from "@/app/actions/auth";
import { useRouter } from "next/navigation";

interface SessionData { nombre: string; correo: string; rol: string; }

export default function AdminConfiguracionPage() {
  const router = useRouter();
  const [isDark, setIsDark] = useState(true);
  const [session, setSession] = useState<SessionData | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    setIsDark(!html.classList.contains("light"));
    fetch("/api/me", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => { if (d?.data) setSession({ nombre: d.data.nombre, correo: d.data.correo, rol: d.data.rol }); })
      .catch(() => {});
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    if (isDark) { html.classList.add("light"); localStorage.setItem("theme", "light"); }
    else         { html.classList.remove("light"); localStorage.setItem("theme", "dark"); }
    setIsDark((p) => !p);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await logoutUser();
    router.push("/login");
  };

  return (
    <div className="space-y-6 max-w-2xl reveal">
      <div className="space-y-1">
        <p className="section-eyebrow">Sistema</p>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
            className="text-3xl font-bold text-(--text)">
          Configuración
        </h1>
        <p className="text-sm text-(--text-secondary)">Gestiona tu cuenta de administrador.</p>
      </div>

      {/* Cuenta */}
      <section className="card-interactive reveal-1 rounded-2xl bg-(--bg-secondary) border border-(--border) overflow-hidden">
        <div className="px-6 py-4 border-b border-(--border)/60 bg-linear-to-r from-(--accent-600)/8 to-transparent flex items-center gap-3">
          <div className="p-2 rounded-lg bg-(--accent-600)/20">
            <User className="h-4 w-4 text-(--accent-400)" />
          </div>
          <h2 style={{ fontFamily: "var(--font-display)" }} className="font-bold text-(--text)">Información de Cuenta</h2>
        </div>
        <div className="p-6 space-y-1">
          {session ? (
            <>
              {[{ label: "Nombre", value: session.nombre }, { label: "Correo", value: session.correo }].map(({ label, value }, i) => (
                <div key={label} className={`flex items-center justify-between py-3 ${i > 0 ? "border-t border-(--border)/60" : ""}`}>
                  <span className="text-sm text-(--text-secondary) font-medium">{label}</span>
                  <span className="text-sm text-(--text) font-semibold">{value}</span>
                </div>
              ))}
              <div className="flex items-center justify-between py-3 border-t border-(--border)/60">
                <span className="text-sm text-(--text-secondary) font-medium">Rol</span>
                <span className="px-3 py-1 rounded-full bg-(--accent-600)/20 text-(--accent-400) text-xs font-bold">Administrador</span>
              </div>
            </>
          ) : (
            <div className="py-4 text-center text-(--text-secondary) text-sm">Cargando…</div>
          )}
        </div>
      </section>

      {/* Permisos */}
      <section className="card-interactive reveal-2 rounded-2xl bg-(--bg-secondary) border border-(--border) overflow-hidden">
        <div className="px-6 py-4 border-b border-(--border)/60 bg-linear-to-r from-(--violet-600)/8 to-transparent flex items-center gap-3">
          <div className="p-2 rounded-lg bg-(--violet-500)/20">
            <Shield className="h-4 w-4 text-(--violet-400)" />
          </div>
          <h2 style={{ fontFamily: "var(--font-display)" }} className="font-bold text-(--text)">Permisos de Administrador</h2>
        </div>
        <div className="p-6 space-y-3">
          {["Gestión de usuarios", "Aprobación de solicitudes de rol", "Administración de viajes", "Acceso a reportes"].map((p) => (
            <div key={p} className="flex items-center gap-3 text-sm">
              <div className="h-2 w-2 rounded-full bg-(--success) shrink-0" />
              <span className="text-(--text-secondary)">{p}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Apariencia */}
      <section className="card-interactive reveal-3 rounded-2xl bg-(--bg-secondary) border border-(--border) overflow-hidden">
        <div className="px-6 py-4 border-b border-(--border)/60 bg-linear-to-r from-(--accent-600)/8 to-transparent flex items-center gap-3">
          <div className="p-2 rounded-lg bg-(--accent-600)/20">
            {isDark ? <Moon className="h-4 w-4 text-(--accent-400)" /> : <Sun className="h-4 w-4 text-(--accent-400)" />}
          </div>
          <h2 style={{ fontFamily: "var(--font-display)" }} className="font-bold text-(--text)">Apariencia</h2>
        </div>
        <div className="p-6 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-(--text) text-sm">Tema de la interfaz</p>
            <p className="text-xs text-(--text-secondary) mt-0.5">Actualmente: <span className="font-semibold">{isDark ? "Oscuro" : "Claro"}</span></p>
          </div>
          <button onClick={toggleTheme}
            className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent-500) ${isDark ? "bg-(--accent-600)" : "bg-(--border)"}`}>
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${isDark ? "translate-x-8" : "translate-x-1"}`} />
          </button>
        </div>
      </section>

      {/* Logout */}
      <section className="reveal-4 rounded-2xl bg-(--danger)/5 border border-(--danger)/20 overflow-hidden">
        <div className="p-6 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="font-bold text-(--text) text-sm">Cerrar sesión</p>
            <p className="text-xs text-(--text-secondary) mt-0.5">Tu sesión de administrador se cerrará.</p>
          </div>
          <button onClick={handleLogout} disabled={loggingOut}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-(--danger) hover:bg-(--danger)/90 disabled:opacity-50 text-white font-semibold transition-colors text-sm">
            <LogOut className="h-4 w-4" />
            {loggingOut ? "Cerrando…" : "Cerrar Sesión"}
          </button>
        </div>
      </section>
    </div>
  );
}
