"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  User,
  Clock,
  DollarSign,
  Users,
  Settings,
  BarChart3,
  FileText,
  CreditCard,
  Star,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  description?: string;
}

interface NavigationConfig {
  conductor: NavItem[];
  pasajero: NavItem[];
  admin: NavItem[];
}

const NAVIGATION_CONFIG: NavigationConfig = {
  conductor: [
    {
      label: "Mis Viajes",
      href: "/dashboard/conductor",
      icon: Home,
      description: "Gestiona y publica tus viajes",
    },
    {
      label: "Perfil",
      href: "/dashboard/conductor/perfil",
      icon: User,
      description: "Tu información y contacto",
    },
    {
      label: "Historial",
      href: "/dashboard/conductor/historial",
      icon: Clock,
      description: "Viajes completados",
    },
    {
      label: "Ganancias",
      href: "/dashboard/conductor/ganancias",
      icon: DollarSign,
      description: "Tus ingresos",
    },
    {
      label: "Pasajeros",
      href: "/dashboard/conductor/pasajeros",
      icon: Users,
      description: "Tu comunidad",
    },
    {
      label: "Configuración",
      href: "/dashboard/conductor/configuracion",
      icon: Settings,
      description: "Ajustes",
    },
  ],
  pasajero: [
    {
      label: "Mis Viajes",
      href: "/dashboard/pasajero",
      icon: Home,
      description: "Busca y reserva viajes",
    },
    {
      label: "Perfil",
      href: "/dashboard/pasajero/perfil",
      icon: User,
      description: "Tu información",
    },
    {
      label: "Historial",
      href: "/dashboard/pasajero/historial",
      icon: Clock,
      description: "Tus reservas",
    },
    {
      label: "Pagos",
      href: "/dashboard/pasajero/pagos",
      icon: CreditCard,
      description: "Métodos de pago",
    },
    {
      label: "Calificaciones",
      href: "/dashboard/pasajero/calificaciones",
      icon: Star,
      description: "Tus reseñas",
    },
    {
      label: "Configuración",
      href: "/dashboard/pasajero/configuracion",
      icon: Settings,
      description: "Ajustes",
    },
  ],
  admin: [
    {
      label: "Dashboard",
      href: "/dashboard/admin",
      icon: BarChart3,
      description: "Resumen general",
    },
    {
      label: "Usuarios",
      href: "/dashboard/admin/usuarios",
      icon: Users,
      description: "Gestionar usuarios",
    },
    {
      label: "Viajes",
      href: "/dashboard/admin/viajes",
      icon: Home,
      description: "Todos los viajes",
    },
    {
      label: "Reportes",
      href: "/dashboard/admin/reportes",
      icon: FileText,
      description: "Análisis y reportes",
    },
    {
      label: "Configuración",
      href: "/dashboard/admin/configuracion",
      icon: Settings,
      description: "Ajustes del sistema",
    },
  ],
};

interface NavigationBreadcrumbProps {
  userRole: "pasajero" | "conductor" | "admin";
}

export default function NavigationBreadcrumb({
  userRole,
}: NavigationBreadcrumbProps) {
  const pathname = usePathname();
  const navItems = NAVIGATION_CONFIG[userRole];

  const isActive = (href: string): boolean => {
    if (href === "/dashboard/conductor" && pathname === "/dashboard/conductor")
      return true;
    if (href === "/dashboard/pasajero" && pathname === "/dashboard/pasajero")
      return true;
    if (href === "/dashboard/admin" && pathname === "/dashboard/admin")
      return true;
    return pathname.startsWith(href) && href !== "/dashboard/conductor" && href !== "/dashboard/pasajero" && href !== "/dashboard/admin";
  };

  return (
    <div className="border-b border-(--border) bg-(--bg)/50 backdrop-blur-sm sticky top-14 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navegación Horizontal */}
        <div className="flex items-center gap-1 overflow-x-auto py-3 scrollbar-hide">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm whitespace-nowrap transition-all duration-200 border ${
                  active
                    ? "bg-gradient-to-r from-(--accent-600)/30 to-(--violet-500)/20 text-(--accent-300) border-(--accent-500)/50 shadow-lg shadow-(--accent-600)/10"
                    : "text-(--text-secondary) border-(--border) hover:text-(--text) hover:border-(--accent-500)/30 hover:bg-(--bg-tertiary)/50"
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
