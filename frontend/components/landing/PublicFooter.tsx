"use client";

import Link from "next/link";
import { Car, CheckCircle2 } from "lucide-react";

export default function PublicFooter() {
  return (
    <footer className="footer-surface mt-10">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-8">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="h-9 w-9 rounded-xl flex items-center justify-center shadow-md" style={{ background: "var(--gradient-route)" }}>
                <Car className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-route" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>Car4You</span>
            </div>
            <p className="text-sm text-(--text-muted) leading-relaxed max-w-[220px]">La plataforma más moderna y segura para viajes compartidos.</p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-(--text) mb-4 tracking-wide">Producto</h4>
            <ul className="space-y-3">
              {[
                { label: "Inicio", href: "/" },
                { label: "Para pasajeros", href: "/pasajeros" },
                { label: "Para conductores", href: "/conductores" },
              ].map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-(--text-muted) hover:text-(--accent-400) transition-colors duration-200">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-(--text) mb-4 tracking-wide">Legal</h4>
            <ul className="space-y-3">
              {[
                { label: "Privacidad", href: "/" },
                { label: "Términos", href: "/" },
              ].map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-(--text-muted) hover:text-(--accent-400) transition-colors duration-200">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-(--border) flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-(--text-subtle)">© 2026 Car4You. Todos los derechos reservados.</p>
          <div className="flex items-center gap-2 text-xs text-(--text-subtle)">
            <CheckCircle2 className="w-3.5 h-3.5 text-(--mob-cyan)" /> Hecho con cuidado para tu movilidad
          </div>
        </div>
      </div>
    </footer>
  );
}
