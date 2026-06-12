"use client";

import { loginUser } from "@/app/actions/auth";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, LogIn, Car } from "lucide-react";

interface LoginFormEnhancedProps {
  onFieldFocus: (field: "email" | "password") => void;
  onFieldBlur: () => void;
  onSubmit: () => void;
}

export default function LoginFormEnhanced({
  onFieldFocus,
  onFieldBlur,
  onSubmit,
}: LoginFormEnhancedProps) {
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const showLogoutMessage = searchParams.get("logout") === "true";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    onSubmit();

    const formData = new FormData(e.currentTarget);

    try {
      const result = await loginUser(formData);

      if (result.success) {
        setSuccess("¡Inicio de sesión exitoso!");
        const redirectParam = searchParams.get("redirect");
        const roleLower = result.user?.rol?.toLowerCase() || "pasajero";

        let defaultRedirect = "/dashboard/pasajero";
        if (roleLower.includes("admin")) defaultRedirect = "/dashboard/admin";
        else if (roleLower.includes("conductor") || roleLower.includes("driver"))
          defaultRedirect = "/dashboard/conductor";

        setTimeout(() => {
          window.location.href = redirectParam || defaultRedirect;
        }, 500);
      } else {
        setError(result.message || "Error en el inicio de sesión");
        setLoading(false);
      }
    } catch (err) {
      setError("Error en la conexión");
      setLoading(false);
      console.error(err);
    }
  };

  return (
    <div className="w-full animate-scale-in">
      {/* ── Card ── */}
      <div
        className="glass-panel rounded-2xl p-8 sm:p-10"
        style={{ boxShadow: "0 24px 60px rgba(79,70,229,0.18), 0 0 0 1px var(--border-accent)" }}
      >
        {/* Header */}
        <div className="mb-8 text-center animate-slide-up" style={{ animationDelay: "0.05s" }}>
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl shadow-lg shadow-(--accent-600)/30 mb-5" style={{ background: "var(--gradient-route)" }}>
            <Car className="w-6 h-6 text-white" />
          </div>

          <div className="live-chip mb-4 mx-auto w-fit">
            <span className="live-dot" /> Acceso Seguro
          </div>

          <h1
            className="text-3xl md:text-4xl mb-3 font-bold"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.04em" }}
          >
            <span className="text-route">Bienvenido</span>
          </h1>
          <p className="text-sm text-(--text-secondary) leading-relaxed">
            Accede a tu cuenta de Car4You y continúa tu viaje
          </p>
        </div>

        {/* ── Alerts ── */}
        {showLogoutMessage && (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-xl border border-(--success)/25 bg-(--success)/8 p-4 animate-fade-in"
          >
            <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-(--success) mt-0.5" />
            <p className="text-sm font-medium text-(--success)">Has cerrado sesión correctamente.</p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            aria-live="assertive"
            className="mb-6 flex items-start gap-3 rounded-xl border border-(--danger)/25 bg-(--danger)/8 p-4 animate-fade-in"
          >
            <AlertCircle className="h-5 w-5 flex-shrink-0 text-(--danger) mt-0.5" />
            <p className="text-sm font-medium text-(--danger)">{error}</p>
          </div>
        )}

        {success && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 flex items-start gap-3 rounded-xl border border-(--success)/25 bg-(--success)/8 p-4 animate-fade-in"
          >
            <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-(--success) mt-0.5" />
            <p className="text-sm font-medium text-(--success)">Inicio de sesión exitoso</p>
          </div>
        )}

        {/* ── Form ── */}
        <form onSubmit={handleSubmit} className="space-y-4 animate-slide-up" style={{ animationDelay: "0.1s" }}>
          {/* Email */}
          <div className="input-float">
            <input
              id="correo"
              type="email"
              name="correo"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              required
              placeholder=" "
              onFocus={() => onFieldFocus("email")}
              onBlur={onFieldBlur}
            />
            <label htmlFor="correo">Correo electrónico</label>
          </div>

          {/* Password */}
          <div className="input-float">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              minLength={6}
              required
              placeholder=" "
              className="!pr-11"
              onFocus={() => onFieldFocus("password")}
              onBlur={onFieldBlur}
            />
            <label htmlFor="password">Contraseña</label>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-(--text-subtle) hover:text-(--accent-500) transition-colors duration-200 p-1 z-10"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3.5 rounded-xl font-semibold transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed btn-base btn-route hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 text-base"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Iniciando sesión...
                </>
              ) : (
                <>
                  Iniciar Sesión
                  <LogIn className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Divider */}
        <div className="divider my-6" />

        {/* Footer link */}
        <p className="text-center text-sm text-(--text-subtle) animate-slide-up" style={{ animationDelay: "0.15s" }}>
          ¿No tienes cuenta?{" "}
          <Link
            href="/registro"
            className="font-bold text-(--accent-500) hover:text-(--accent-400) transition-colors duration-200 hover:underline underline-offset-4"
          >
            Regístrate aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
