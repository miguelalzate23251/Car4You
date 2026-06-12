"use client";
import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { useEffect, useState } from "react";

interface SessionData {
  userId: number;
  nombre: string;
  correo: string;
  rol: string;
}

const adminItems = [
  { label: "Métricas", href: "/dashboard/admin", icon: "BarChart2" },
  { label: "Usuarios", href: "/dashboard/admin/usuarios", icon: "Users" },
  { label: "Reportes", href: "/dashboard/admin/reportes", icon: "FileText" },
  {
    label: "Tablas Tipo",
    href: "/dashboard/admin/tablas",
    icon: "List",
    subItems: [
      { label: "Tipos de Roles", href: "/dashboard/admin/tablas/tipos-roles" },
      { label: "Ciudades", href: "/dashboard/admin/tablas/ciudades" },
      { label: "Estados de Pago", href: "/dashboard/admin/tablas/estados-pago" },
      { label: "Estados de Reserva", href: "/dashboard/admin/tablas/estados-reserva" },
      { label: "Estados de Viaje", href: "/dashboard/admin/tablas/estados-viaje" },
      { label: "Marcas de Vehículos", href: "/dashboard/admin/tablas/marcas-vehiculos" },
      { label: "Métodos de Pago", href: "/dashboard/admin/tablas/metodos-pago" },
    ]
  },
];

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

export default function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [session, setSession] = useState<SessionData | null>(null);

  useEffect(() => {
    // Lee la sesión desde el endpoint /api/me del frontend (verifica el JWT en cookie httpOnly).
    const loadSession = async () => {
      try {
        const response = await fetch("/api/me", { credentials: "include" });
        const data = await response.json();
        // /api/me responde { success: true, data: { userId, nombre, correo, rol } }
        if (response.ok && data?.success && data?.data) {
          setSession({
            userId: Number(data.data.userId),
            nombre: String(data.data.nombre || ""),
            correo: String(data.data.correo || ""),
            rol: String(data.data.rol || "pasajero"),
          });
        } else {
          setSession(null);
        }
      } catch (error) {
        console.error("Error loading session:", error);
        setSession(null);
      }
    };

    loadSession();
  }, []);

  const isAdmin = pathname?.startsWith("/dashboard/admin");
  const isDriver = pathname?.startsWith("/dashboard/conductor");
  const isPassenger = pathname?.startsWith("/dashboard/pasajero");

  // Identidad de color por rol (los tokens [data-role] viven en globals.css)
  const dataRole = isAdmin ? "admin" : isDriver ? "conductor" : isPassenger ? "pasajero" : undefined;

  if (isAdmin) {
    return (
      <div data-role={dataRole} className="min-h-screen flex flex-col text-(--text)">
        <Header userName={session?.nombre} userRole={session?.rol} />
        <div className="flex flex-1">
          <Sidebar items={adminItems} />
          <main className="flex-1 p-6 md:p-8">
            <div className="container">{children}</div>
          </main>
        </div>
      </div>
    );
  }

  if (isDriver || isPassenger) {
    // El layout de cada rol (conductor/pasajero) ya provee su propia cabecera
    // completa (HeaderDashboard) y su <main>. Aquí solo aportamos la identidad
    // de color por rol para evitar cabeceras y navegaciones duplicadas.
    return (
      <div data-role={dataRole} className="min-h-screen text-(--text)">
        {children}
      </div>
    );
  }

  return (
    <div data-role={dataRole} className="min-h-screen text-(--text)">
      <Header userName={session?.nombre} userRole={session?.rol} />
      <main className="p-6">
        <div className="container">{children}</div>
      </main>
    </div>
  );
}
