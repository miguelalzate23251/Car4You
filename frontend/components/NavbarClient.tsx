"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X, LogOut, Home } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import Button from "./Button";
import { SessionData } from "@/lib/types";

export default function NavbarClient({ session }: { session: SessionData | null }) {
  const [isOpen, setIsOpen] = useState(false);

  const getDashboardLink = () => {
    if (!session) return "/";
    if (session.rol === "admin") return "/dashboard/admin";
    if (session.rol === "conductor") return "/dashboard/conductor";
    return "/dashboard/pasajero";
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (e) {
      // ignore — we'll redirect anyway
    } finally {
      window.location.href = "/login?logout=true";
    }
  };

  return (
    <header className="w-full border-b border-white/10 bg-(--surface)/95 backdrop-blur-xl sticky top-0 z-50 shadow-[0_20px_60px_-40px_rgba(0,0,0,0.8)]">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link href={session ? getDashboardLink() : "/"} className="flex items-center gap-3 group">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-500 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-indigo-600/40 group-hover:shadow-indigo-600/50 transition-all">
            C4
          </div>
          <span className="font-bold text-lg text-(--text) group-hover:text-indigo-400 transition-colors">
            Car4You
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm text-(--muted)">
          {session ? (
            <>
              <span className="text-(--text) font-medium">¡Hola, {session.nombre}!</span>
              <Link
                href={getDashboardLink()}
                className="flex items-center gap-2 text-(--muted) hover:text-(--text) transition-colors"
              >
                <Home className="h-4 w-4" />
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link href="/landing" className="hover:text-(--text) transition-colors">
                Cómo funciona
              </Link>
              <Link href="/landing" className="hover:text-(--text) transition-colors">
                Viajes
              </Link>
              <Link href="/landing" className="hover:text-(--text) transition-colors">
                Conductores
              </Link>
            </>
          )}
        </nav>

        {/* Desktop Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          {session ? (
            <button
              onClick={handleLogout}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            >
              <LogOut className="h-4 w-4" />
              Cerrar Sesión
            </button>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-(--text)">
                  Iniciar Sesión
                </Button>
              </Link>
              <Link href="/registro">
                <Button size="sm">Registrarse</Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-(--text)"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-(--border) bg-(--card) p-4 space-y-4">
          {session ? (
            <>
              <div className="text-sm text-(--text) font-medium py-2">¡Hola, {session.nombre}!</div>
              <Link
                href={getDashboardLink()}
                className="block text-sm text-(--muted) hover:text-(--text) transition-colors py-2"
              >
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/20"
              >
                <LogOut className="h-4 w-4" />
                Cerrar Sesión
              </button>
            </>
          ) : (
            <>
              <Link href="/landing" className="block text-sm text-(--muted) hover:text-(--text) transition-colors py-2">
                Cómo funciona
              </Link>
              <Link href="/landing" className="block text-sm text-(--muted) hover:text-(--text) transition-colors py-2">
                Viajes
              </Link>
              <Link href="/landing" className="block text-sm text-(--muted) hover:text-(--text) transition-colors py-2">
                Conductores
              </Link>
              <div className="flex flex-col gap-2 pt-4">
                <ThemeToggle />
                <div className="flex gap-2">
                  <Link href="/login" className="flex-1">
                    <Button variant="ghost" size="sm" className="w-full">
                      Iniciar Sesión
                    </Button>
                  </Link>
                  <Link href="/registro" className="flex-1">
                    <Button size="sm" className="w-full">
                      Registrarse
                    </Button>
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
}
