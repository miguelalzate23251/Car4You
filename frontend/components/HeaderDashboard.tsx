"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Settings, Sun, Moon, Home, User, Clock, DollarSign, Users, BarChart3, FileText, CreditCard, Star, CheckSquare, Trophy, Car } from "lucide-react";
import { useNotifications } from "@/context/NotificationsContext";

interface HeaderDashboardProps {
  userRole: "pasajero" | "conductor" | "admin";
  userName?: string;
  userId?: number;
}

const NAVIGATION_CONFIG = {
  conductor: [
    { label: "Mis Viajes", href: "/dashboard/conductor", icon: Home },
    { label: "Vehículo", href: "/dashboard/conductor/vehiculo", icon: Car },
    { label: "Perfil", href: "/dashboard/conductor/perfil", icon: User },
    { label: "Historial", href: "/dashboard/conductor/historial", icon: Clock },
    { label: "Ganancias", href: "/dashboard/conductor/ganancias", icon: DollarSign },
    { label: "Logros", href: "/dashboard/conductor/logros", icon: Trophy },
    { label: "Pasajeros", href: "/dashboard/conductor/pasajeros", icon: Users },
    { label: "Configuración", href: "/dashboard/conductor/configuracion", icon: Settings },
  ],
  pasajero: [
    { label: "Mis Viajes", href: "/dashboard/pasajero", icon: Home },
    { label: "Perfil", href: "/dashboard/pasajero/perfil", icon: User },
    { label: "Historial", href: "/dashboard/pasajero/historial", icon: Clock },
    { label: "Reservas", href: "/dashboard/pasajero/reservas", icon: FileText },
    { label: "Pagos", href: "/dashboard/pasajero/pagos", icon: CreditCard },
    { label: "Logros", href: "/dashboard/pasajero/logros", icon: Trophy },
    { label: "Calificaciones", href: "/dashboard/pasajero/calificaciones", icon: Star },
    { label: "Configuración", href: "/dashboard/pasajero/configuracion", icon: Settings },
  ],
  admin: [
    { label: "Dashboard", href: "/dashboard/admin", icon: BarChart3 },
    { label: "Usuarios", href: "/dashboard/admin/usuarios", icon: Users },
    { label: "Solicitudes", href: "/dashboard/admin/solicitudes", icon: CheckSquare },
    { label: "Viajes", href: "/dashboard/admin/viajes", icon: Home },
    { label: "Configuración", href: "/dashboard/admin/configuracion", icon: Settings },
  ],
};

export default function HeaderDashboard({
  userRole,
  userName = "Usuario",
  userId,
}: HeaderDashboardProps) {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const { totalUnread } = useNotifications();

  // Badge de mensajes sin leer en el ítem de chat de cada rol.
  const CHAT_NAV_HREF: Record<string, string> = {
    conductor: "/dashboard/conductor/pasajeros",
    pasajero: "/dashboard/pasajero/reservas",
    admin: "",
  };
  const badges: Record<string, number> = totalUnread
    ? { [CHAT_NAV_HREF[userRole]]: totalUnread }
    : {};

  useEffect(() => {
    setMounted(true);
    const htmlElement = document.documentElement;
    const currentTheme = htmlElement.classList.contains("light") ? "light" : "dark";
    setIsDarkMode(currentTheme === "dark");
  }, []);

  const toggleTheme = () => {
    const htmlElement = document.documentElement;
    if (isDarkMode) {
      htmlElement.classList.add("light");
      localStorage.setItem("theme", "light");
      setIsDarkMode(false);
    } else {
      htmlElement.classList.remove("light");
      localStorage.setItem("theme", "dark");
      setIsDarkMode(true);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
      window.location.href = "/login?logout=true";
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const roleInfo = {
    pasajero: { emoji: "🚗", label: "Pasajero" },
    conductor: { emoji: "🚕", label: "Conductor" },
    admin: { emoji: "👨‍💼", label: "Administrador" },
  };

  const role = roleInfo[userRole];
  const navItems = NAVIGATION_CONFIG[userRole];

  const isActive = (href: string): boolean => {
    return pathname === href || (pathname.startsWith(href) && href !== `/dashboard/${userRole}`);
  };

  if (!mounted) return null;

  const iconBtn =
    "grid place-items-center h-9 w-9 rounded-lg bg-(--bg-secondary) border border-(--border) text-(--text-secondary) hover:text-(--accent-400) hover:border-(--border-accent) hover:bg-(--bg-tertiary) transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent-500)";

  return (
    <header className="sticky top-0 z-30 border-b border-(--border) bg-(--bg)/85 backdrop-blur-xl shadow-sm">
      {/* Fila Superior */}
      <div className="max-w-full px-4 sm:px-6 lg:px-8 py-2.5 border-b border-(--border)/60">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="h-9 w-9 rounded-xl flex items-center justify-center text-white shadow-lg shadow-(--accent-600)/40"
              style={{ background: "var(--gradient-route)", fontFamily: "var(--font-display)", fontWeight: 700, letterSpacing: "-0.03em" }}
            >
              C4
            </div>
            <div className="hidden sm:flex flex-col leading-tight">
              <p className="text-sm font-semibold text-(--text) m-0">{userName}</p>
              <span className="inline-flex items-center gap-1 text-[0.7rem] font-semibold text-(--accent-400)">
                <span aria-hidden="true">{role.emoji}</span>
                {role.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button onClick={toggleTheme} className={iconBtn} aria-label="Cambiar tema">
              {isDarkMode ? (
                <Sun className="h-4 w-4 text-(--accent-400)" />
              ) : (
                <Moon className="h-4 w-4 text-(--accent-400)" />
              )}
            </button>
            <Link href={`/dashboard/${userRole}/configuracion`} className={iconBtn} aria-label="Ajustes">
              <Settings className="h-4 w-4" />
            </Link>
            <button onClick={handleLogout} className={iconBtn} aria-label="Cerrar sesión">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Fila Inferior: Navegación */}
      <div className="max-w-full px-4 sm:px-6 lg:px-8 py-2.5">
        <nav className="flex items-center gap-1 overflow-x-auto scrollbar-hide" aria-label="Navegación principal">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            const badge = badges[item.href] ?? 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent-500) ${
                  active
                    ? "text-(--accent-300) bg-[rgba(99,102,241,0.10)]"
                    : "text-(--text-secondary) hover:text-(--text) hover:bg-(--bg-tertiary)/60"
                }`}
              >
                {/* Icono con badge */}
                <span className="relative shrink-0">
                  <Icon className={`h-3.5 w-3.5 transition-transform duration-300 ${active ? "" : "group-hover:scale-110"}`} />
                  {badge > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 h-3.5 min-w-[0.875rem] rounded-full bg-red-500 text-[9px] font-bold text-white flex items-center justify-center px-0.5 leading-none">
                      {badge > 9 ? "9+" : badge}
                    </span>
                  )}
                </span>
                <span className="hidden sm:inline">{item.label}</span>
                {/* Indicador activo */}
                <span
                  className={`absolute left-3 right-3 -bottom-[3px] h-0.5 rounded-full bg-gradient-to-r from-(--accent-500) to-(--violet-500) transition-opacity duration-300 ${
                    active ? "opacity-100" : "opacity-0"
                  }`}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
