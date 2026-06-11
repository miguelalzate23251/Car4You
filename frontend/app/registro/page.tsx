"use client";

import { useState } from "react";
import RegisterForm from "./form";
import Link from "next/link";
import { ArrowLeft, Car, CheckCircle2 } from "lucide-react";
import { ROLES, type TipoCuenta } from "@/lib/roles";

export default function RegistroPage() {
  const [tipoCuenta, setTipoCuenta] = useState<TipoCuenta>("pasajero");
  const role = ROLES[tipoCuenta];
  const RoleIcon = role.icon;

  return (
    <div className="min-h-screen w-full grid lg:grid-cols-2">
      {/* ── Formulario ── */}
      <main className="relative flex items-center justify-center p-6 sm:p-12 bg-(--bg) order-2 lg:order-1">
        <Link
          href="/"
          className="lg:hidden absolute top-5 left-5 inline-flex items-center gap-2 rounded-full bg-(--bg-secondary) border border-(--border) px-4 py-2 text-sm font-semibold text-(--text) shadow-md hover:border-(--border-accent) hover:text-(--accent-400) transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Inicio
        </Link>

        <RegisterForm tipoCuenta={tipoCuenta} onTipoChange={setTipoCuenta} />
      </main>

      {/* ── Panel reactivo al rol (cambia color + contenido) ── */}
      <aside
        data-role={tipoCuenta}
        className="relative hidden lg:flex flex-col justify-between p-10 xl:p-14 overflow-hidden text-white order-1 lg:order-2 transition-colors duration-500"
        style={{
          background: `radial-gradient(circle at 80% 12%, ${role.glow}, transparent 48%), radial-gradient(circle at 12% 88%, rgba(34,211,238,0.16), transparent 50%), linear-gradient(200deg, #14132b 0%, #0f1024 45%, #0B1020 100%)`,
        }}
      >
        <div className="absolute inset-0 map-bg opacity-25" aria-hidden="true" />

        {/* Top: volver + logo */}
        <div className="relative flex items-center justify-between gap-4 flex-wrap">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 backdrop-blur-sm transition-all hover:-translate-y-0.5"
          >
            <ArrowLeft className="w-4 h-4" /> Volver al inicio
          </Link>
          <Link href="/" className="flex items-center gap-2.5 group shrink-0" aria-label="Car4You inicio">
            <span className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>Car4You</span>
            <span className="grid place-items-center h-10 w-10 rounded-xl shrink-0 group-hover:scale-105 transition-transform" style={{ background: "var(--gradient-route)" }}>
              <Car className="w-5 h-5 text-white" />
            </span>
          </Link>
        </div>

        {/* Centro: emblema + contenido del rol (re-anima al cambiar de rol) */}
        <div key={tipoCuenta} className="relative my-8 animate-fade-in">
          {/* Emblema grande */}
          <div className="flex items-center gap-4 mb-8">
            <span
              className="grid place-items-center h-20 w-20 rounded-3xl text-white shrink-0 animate-float shadow-2xl"
              style={{ background: role.gradient, boxShadow: `0 20px 50px ${role.glow}` }}
            >
              <RoleIcon className="w-10 h-10" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70 m-0">Te registrarás como</p>
              <p className="text-3xl font-bold m-0" style={{ fontFamily: "var(--font-display)", color: "#fff" }}>{role.label}</p>
            </div>
          </div>

          {/* Titular + descripción */}
          <h2 className="text-white font-bold leading-tight mb-3" style={{ fontSize: "clamp(1.7rem,2.4vw,2.3rem)" }}>
            {role.titulo}
          </h2>
          <p className="text-white/80 text-base leading-relaxed max-w-md mb-8">{role.descripcion}</p>

          {/* Beneficios del rol */}
          <ul className="space-y-4 max-w-md">
            {role.perks.map((perk, i) => (
              <li
                key={perk}
                className="flex items-center gap-3.5 text-[0.97rem] font-medium text-white reveal"
                style={{ animationDelay: `${0.1 + i * 0.1}s` }}
              >
                <span className="grid place-items-center h-9 w-9 rounded-xl shrink-0" style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)" }}>
                  <CheckCircle2 className="w-5 h-5" style={{ color: role.color }} />
                </span>
                <span className="text-white/90">{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pie: micro-mensaje */}
        <p className="relative text-sm text-white/60">
          Únete a miles de personas que ya se mueven mejor con Car4You.
        </p>
      </aside>
    </div>
  );
}
