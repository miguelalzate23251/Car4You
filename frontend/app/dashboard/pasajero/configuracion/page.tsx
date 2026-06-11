"use client";

import { useState, useEffect } from "react";
import { Sun, Moon, LogOut, Lock, User, Shield, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react";
import { logoutUser } from "@/app/actions/auth";
import { useRouter } from "next/navigation";

interface SessionData { nombre: string; correo: string; rol: string; }

export default function ConfiguracionPage() {
  const router = useRouter();
  const [isDark, setIsDark] = useState(true);
  const [session, setSession] = useState<SessionData | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

  const [pwForm, setPwForm] = useState({ actual: "", nueva: "", confirmar: "" });
  const [showPw, setShowPw] = useState({ actual: false, nueva: false, confirmar: false });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwNotice, setPwNotice] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  useEffect(() => {
    const html = document.documentElement;
    setIsDark(!html.classList.contains("light"));
    fetch("/api/me", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.data) {
          setSession({ nombre: d.data.nombre, correo: d.data.correo, rol: d.data.rol });
          setUserId(Number(d.data.userId));
        }
      })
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

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwNotice(null);
    if (!pwForm.nueva || !pwForm.actual) { setPwNotice({ tipo: "error", texto: "Completa todos los campos" }); return; }
    if (pwForm.nueva !== pwForm.confirmar) { setPwNotice({ tipo: "error", texto: "Las contraseñas nuevas no coinciden" }); return; }
    if (pwForm.nueva.length < 6) { setPwNotice({ tipo: "error", texto: "La nueva contraseña debe tener al menos 6 caracteres" }); return; }
    if (!userId) { setPwNotice({ tipo: "error", texto: "Sesión no disponible" }); return; }
    setPwLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/pasajero/perfil/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ contrasena_actual: pwForm.actual, contrasena_nueva: pwForm.nueva }),
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setPwNotice({ tipo: "ok", texto: "Contraseña actualizada correctamente" });
        setPwForm({ actual: "", nueva: "", confirmar: "" });
      } else {
        setPwNotice({ tipo: "error", texto: data?.message || "Error al cambiar contraseña" });
      }
    } catch {
      setPwNotice({ tipo: "error", texto: "Error de conexión" });
    } finally {
      setPwLoading(false);
      setTimeout(() => setPwNotice(null), 5000);
    }
  };

  const rolLabel: Record<string, string> = { admin: "Administrador", conductor: "Conductor", pasajero: "Pasajero" };
  const PW_FIELDS = [
    { key: "actual"    as const, label: "Contraseña actual"           },
    { key: "nueva"     as const, label: "Nueva contraseña"            },
    { key: "confirmar" as const, label: "Confirmar nueva contraseña"  },
  ];

  const initials = session?.nombre
    ? session.nombre.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
    : "PA";

  return (
    <div className="space-y-6 max-w-2xl mx-auto reveal">
      {/* Header */}
      <div className="space-y-1">
        <p className="section-eyebrow">Mi cuenta</p>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
            className="text-3xl font-bold text-(--text)">
          Configuración
        </h1>
        <p className="text-sm text-(--text-secondary)">Personaliza tu experiencia en Car4You.</p>
      </div>

      {/* Avatar + perfil rápido */}
      <div className="card-interactive reveal-1 rounded-2xl bg-(--bg-secondary) border border-(--border) p-6 flex items-center gap-5">
        <div
          className="h-16 w-16 rounded-2xl flex items-center justify-center text-white text-xl font-bold shrink-0 shadow-lg"
          style={{ background: "var(--gradient-route)" }}
        >
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-(--text) text-lg leading-tight truncate">{session?.nombre ?? "Cargando…"}</p>
          <p className="text-sm text-(--text-secondary) truncate">{session?.correo}</p>
          <span className="mt-1 inline-flex px-2.5 py-0.5 rounded-full bg-(--accent-600)/20 text-(--accent-400) text-xs font-bold">Pasajero</span>
        </div>
        <a href="/dashboard/pasajero"
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-(--border) text-xs font-semibold text-(--text-secondary) hover:text-(--text) hover:bg-(--bg-tertiary) transition-all shrink-0">
          Mis viajes →
        </a>
      </div>

      {/* Cuenta */}
      <section className="card-interactive reveal-1 rounded-2xl bg-(--bg-secondary) border border-(--border) overflow-hidden">
        <div className="px-6 py-4 border-b border-(--border)/60 bg-gradient-to-r from-(--accent-600)/8 to-transparent flex items-center gap-3">
          <div className="p-2 rounded-lg bg-(--accent-600)/20">
            <User className="h-4 w-4 text-(--accent-400)" />
          </div>
          <h2 style={{ fontFamily: "var(--font-display)" }}
              className="font-bold text-(--text)">Información de Cuenta</h2>
        </div>
        <div className="p-6 space-y-1">
          {session ? (
            <>
              {[
                { label: "Nombre",  value: session.nombre },
                { label: "Correo",  value: session.correo },
              ].map(({ label, value }, i) => (
                <div key={label}
                  className={`flex items-center justify-between py-3 ${i > 0 ? "border-t border-(--border)/60" : ""}`}>
                  <span className="text-sm text-(--text-secondary) font-medium">{label}</span>
                  <span className="text-sm text-(--text) font-semibold">{value}</span>
                </div>
              ))}
              <div className="flex items-center justify-between py-3 border-t border-(--border)/60">
                <span className="text-sm text-(--text-secondary) font-medium">Rol</span>
                <span className="px-3 py-1 rounded-full bg-(--accent-600)/20 text-(--accent-400) text-xs font-bold">
                  {rolLabel[session.rol] || session.rol}
                </span>
              </div>
            </>
          ) : (
            <div className="py-4 text-center text-(--text-secondary) text-sm">Cargando…</div>
          )}
          <div className="pt-3 border-t border-(--border)/60">
            <a href="/dashboard/pasajero/perfil"
              className="text-sm text-(--accent-400) hover:text-(--accent-300) font-semibold transition-colors">
              Editar datos personales →
            </a>
          </div>
        </div>
      </section>

      {/* Contraseña */}
      <section className="card-interactive reveal-2 rounded-2xl bg-(--bg-secondary) border border-(--border) overflow-hidden">
        <div className="px-6 py-4 border-b border-(--border)/60 bg-gradient-to-r from-(--accent-600)/8 to-transparent flex items-center gap-3">
          <div className="p-2 rounded-lg bg-(--accent-600)/20">
            <Lock className="h-4 w-4 text-(--accent-400)" />
          </div>
          <h2 style={{ fontFamily: "var(--font-display)" }}
              className="font-bold text-(--text)">Cambiar Contraseña</h2>
        </div>
        <form onSubmit={handleChangePassword} className="p-6 space-y-4">
          {pwNotice && (
            <div className={`flex items-center gap-2 p-3 rounded-xl text-sm font-semibold border ${
              pwNotice.tipo === "ok"
                ? "bg-(--success)/8  border-(--success)/25 text-(--success)"
                : "bg-(--danger)/8   border-(--danger)/25  text-(--danger)"
            }`}>
              {pwNotice.tipo === "ok" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
              {pwNotice.texto}
            </div>
          )}
          {PW_FIELDS.map(({ key, label }) => (
            <div key={key} className="input-float">
              <input
                id={`pw-${key}`}
                type={showPw[key] ? "text" : "password"}
                value={pwForm[key]}
                onChange={(e) => setPwForm((p) => ({ ...p, [key]: e.target.value }))}
                placeholder=" "
                className="!pr-11"
              />
              <label htmlFor={`pw-${key}`}>{label}</label>
              <button type="button"
                onClick={() => setShowPw((p) => ({ ...p, [key]: !p[key] }))}
                aria-label={showPw[key] ? "Ocultar" : "Mostrar"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-(--text-subtle) hover:text-(--accent-400) transition-colors p-1 z-10">
                {showPw[key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          ))}
          <button type="submit" disabled={pwLoading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-(--accent-600) hover:bg-(--accent-500) disabled:opacity-50 text-white font-semibold transition-colors text-sm">
            <Lock className="h-4 w-4" />
            {pwLoading ? "Guardando…" : "Actualizar contraseña"}
          </button>
        </form>
      </section>

      {/* Apariencia */}
      <section className="card-interactive reveal-3 rounded-2xl bg-(--bg-secondary) border border-(--border) overflow-hidden">
        <div className="px-6 py-4 border-b border-(--border)/60 bg-gradient-to-r from-(--accent-600)/8 to-transparent flex items-center gap-3">
          <div className="p-2 rounded-lg bg-(--accent-600)/20">
            {isDark ? <Moon className="h-4 w-4 text-(--accent-400)" /> : <Sun className="h-4 w-4 text-(--accent-400)" />}
          </div>
          <h2 style={{ fontFamily: "var(--font-display)" }}
              className="font-bold text-(--text)">Apariencia</h2>
        </div>
        <div className="p-6 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-(--text) text-sm">Tema de la interfaz</p>
            <p className="text-xs text-(--text-secondary) mt-0.5">
              Actualmente: <span className="font-semibold">{isDark ? "Oscuro" : "Claro"}</span>
            </p>
          </div>
          <button onClick={toggleTheme}
            className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent-500) ${
              isDark ? "bg-(--accent-600)" : "bg-(--border)"
            }`}>
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${
              isDark ? "translate-x-8" : "translate-x-1"
            }`} />
          </button>
        </div>
      </section>

      {/* Rol */}
      <section className="card-interactive reveal-4 rounded-2xl bg-(--bg-secondary) border border-(--border) overflow-hidden">
        <div className="px-6 py-4 border-b border-(--border)/60 bg-gradient-to-r from-(--violet-600)/8 to-transparent flex items-center gap-3">
          <div className="p-2 rounded-lg bg-(--violet-500)/20">
            <Shield className="h-4 w-4 text-(--violet-400)" />
          </div>
          <h2 style={{ fontFamily: "var(--font-display)" }}
              className="font-bold text-(--text)">Rol y Permisos</h2>
        </div>
        <div className="p-6 space-y-3">
          <p className="text-sm text-(--text-secondary)">
            Tu rol actual es <strong className="text-(--accent-400)">Pasajero</strong>. Si deseas ofrecer viajes como conductor, puedes solicitar un cambio de rol.
          </p>
          <a href="/dashboard/pasajero/perfil"
            className="inline-flex items-center gap-1.5 text-sm text-(--accent-400) hover:text-(--accent-300) font-semibold transition-colors">
            Solicitar cambio a Conductor →
          </a>
        </div>
      </section>

      {/* Logout */}
      <section className="reveal-5 rounded-2xl bg-(--danger)/5 border border-(--danger)/20 overflow-hidden">
        <div className="p-6 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="font-bold text-(--text) text-sm">Cerrar sesión</p>
            <p className="text-xs text-(--text-secondary) mt-0.5">Tu sesión se cerrará en todos los dispositivos.</p>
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
