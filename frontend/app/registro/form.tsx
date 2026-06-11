"use client";

import { registerUser } from "@/app/actions/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, UserPlus, Lock, Car, ShieldCheck, User, Phone, Mail } from "lucide-react";
import PremiumButton from "@/components/PremiumButton";
import { ROLES, ROLE_ORDER, type TipoCuenta } from "@/lib/roles";

interface Props {
  tipoCuenta: TipoCuenta;
  onTipoChange: (t: TipoCuenta) => void;
}

export default function RegisterForm({ tipoCuenta, onTipoChange }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const role = ROLES[tipoCuenta];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;
    const codigoEmpresa = String(formData.get("codigo_empresa") || "").trim();

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }
    if (tipoCuenta === "admin" && !codigoEmpresa) {
      setError("El código de empresa es obligatorio para registrarse como administrador");
      return;
    }

    setLoading(true);
    try {
      const result = await registerUser(formData);
      if (result.success) {
        setSuccess("¡Registro exitoso! Redirigiendo...");
        const rol = result.user?.rol || "pasajero";
        const redirectPath =
          rol === "admin" ? "/dashboard/admin" : rol === "conductor" ? "/dashboard/conductor" : "/dashboard/pasajero";
        setTimeout(() => router.push(redirectPath), 1000);
      } else {
        setError(result.message || "Error en el registro");
      }
    } catch (err) {
      setError("Error en la conexión");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-role={tipoCuenta} className="w-full max-w-md z-10 px-4 sm:px-0">
      <div className="glass-panel rounded-2xl p-7 md:p-9 animate-scale-in" style={{ boxShadow: "0 24px 60px rgba(0,0,0,0.25), 0 0 0 1px var(--border-accent)" }}>
        {/* Header */}
        <div className="mb-7 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl shadow-lg mb-4" style={{ background: "var(--gradient-route)" }}>
            <Car className="w-6 h-6 text-white" />
          </div>
          <div className="live-chip mb-4 mx-auto w-fit">
            <span className="live-dot" /> Nuevo en Car4You
          </div>
          <h1 className="text-3xl md:text-[2.4rem] mb-2 font-bold" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.04em" }}>
            <span className="text-route">Crear cuenta</span>
          </h1>
          <p className="text-sm text-(--text-secondary) leading-relaxed">
            Únete y comienza a moverte mejor hoy mismo
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-(--danger)/25 bg-(--danger)/8 p-4 animate-fade-in">
            <AlertCircle className="h-5 w-5 flex-shrink-0 text-(--danger) mt-0.5" />
            <p className="text-sm font-medium text-(--danger)">{error}</p>
          </div>
        )}
        {success && (
          <div role="status" className="mb-5 flex items-start gap-3 rounded-xl border border-(--success)/25 bg-(--success)/8 p-4 animate-fade-in">
            <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-(--success) mt-0.5" />
            <p className="text-sm font-medium text-(--success)">{success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Selector de rol — dentro del formulario */}
          <div>
            <span className="block text-xs font-semibold text-(--text-muted) mb-2 uppercase tracking-wider">
              Quiero registrarme como
            </span>
            <input type="hidden" name="tipo_cuenta" value={tipoCuenta} />
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-(--bg-tertiary) border border-(--border)">
              {ROLE_ORDER.map((k) => {
                const r = ROLES[k];
                const Icon = r.icon;
                const active = tipoCuenta === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => onTipoChange(k)}
                    aria-pressed={active}
                    style={active ? { background: r.gradient, boxShadow: `0 4px 14px ${r.glow}` } : undefined}
                    className={`flex flex-col items-center justify-center gap-1 px-2 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-300 ease-out ${
                      active ? "text-white" : "text-(--text-secondary) hover:text-(--text) hover:bg-(--bg-card)"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nombre */}
          <div className="field">
            <span className="field-ic"><User className="w-5 h-5" /></span>
            <div className="field-body">
              <label htmlFor="nombre" className="field-label">Nombre completo</label>
              <input id="nombre" type="text" name="nombre" required placeholder="Ej: María Gómez" className="field-input" />
            </div>
          </div>

          {/* Teléfono */}
          <div className="field">
            <span className="field-ic"><Phone className="w-5 h-5" /></span>
            <div className="field-body">
              <label htmlFor="telefono" className="field-label">Teléfono (opcional)</label>
              <input id="telefono" type="tel" name="telefono" placeholder="Ej: 300 123 4567" className="field-input" />
            </div>
          </div>

          {/* Correo */}
          <div className="field">
            <span className="field-ic"><Mail className="w-5 h-5" /></span>
            <div className="field-body">
              <label htmlFor="correo" className="field-label">Correo electrónico</label>
              <input id="correo" type="email" name="correo" autoComplete="email" autoCapitalize="none" autoCorrect="off" required placeholder="tucorreo@ejemplo.com" className="field-input" />
            </div>
          </div>

          {/* Contraseña */}
          <div className="field">
            <span className="field-ic"><Lock className="w-5 h-5" /></span>
            <div className="field-body">
              <label htmlFor="password" className="field-label">Contraseña</label>
              <input id="password" type={showPassword ? "text" : "password"} name="password" autoComplete="new-password" minLength={6} required placeholder="Mínimo 6 caracteres" className="field-input" />
            </div>
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"} className="field-toggle">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Confirmar contraseña */}
          <div className="field">
            <span className="field-ic"><Lock className="w-5 h-5" /></span>
            <div className="field-body">
              <label htmlFor="confirmPassword" className="field-label">Confirmar contraseña</label>
              <input id="confirmPassword" type={showConfirm ? "text" : "password"} name="confirmPassword" autoComplete="new-password" minLength={6} required placeholder="Repite tu contraseña" className="field-input" />
            </div>
            <button type="button" onClick={() => setShowConfirm(!showConfirm)} aria-label={showConfirm ? "Ocultar contraseña" : "Mostrar contraseña"} className="field-toggle">
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Código de empresa — solo Admin */}
          {tipoCuenta === "admin" && (
            <div className="animate-fade-in space-y-1.5">
              <div className="field">
                <span className="field-ic"><ShieldCheck className="w-5 h-5" /></span>
                <div className="field-body">
                  <label htmlFor="codigo_empresa" className="field-label">Código de empresa</label>
                  <input id="codigo_empresa" type="password" name="codigo_empresa" required className="field-input" placeholder="Código de tu organización" autoComplete="off" />
                </div>
              </div>
              <p className="flex items-start gap-2 text-xs text-(--text-muted) leading-relaxed m-0">
                <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" style={{ color: role.color }} />
                Necesitas el código de tu organización para crear una cuenta de administrador.
              </p>
            </div>
          )}

          {/* Submit */}
          <div className="pt-1">
            <PremiumButton type="submit" disabled={loading} loading={loading} icon={!loading && <UserPlus className="h-5 w-5" />} iconPosition="right" variant="primary">
              {loading ? "Creando cuenta..." : "Crear mi cuenta"}
            </PremiumButton>
          </div>
        </form>

        <div className="divider my-6" />

        <p className="text-center text-sm text-(--text-subtle)">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-bold text-(--accent-500) hover:text-(--accent-400) transition-colors hover:underline underline-offset-4">
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
