import { User, Car, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type TipoCuenta = "pasajero" | "conductor" | "admin";

export interface RoleMeta {
  key: TipoCuenta;
  label: string;
  /** Color principal del rol */
  color: string;
  /** Gradiente del rol (para emblemas y botones) */
  gradient: string;
  /** Glow para el panel (rgba) */
  glow: string;
  icon: LucideIcon;
  titulo: string;
  descripcion: string;
  perks: string[];
  requiereCodigo?: boolean;
}

export const ROLES: Record<TipoCuenta, RoleMeta> = {
  pasajero: {
    key: "pasajero",
    label: "Pasajero",
    color: "#00C853",
    gradient: "linear-gradient(135deg,#00A846,#00C853)",
    glow: "rgba(0,200,83,0.40)",
    icon: User,
    titulo: "Viaja cómodo y ahorra",
    descripcion: "Encuentra viajes a tu destino y paga mucho menos compartiendo el camino.",
    perks: [
      "Reserva tu cupo en segundos",
      "Hasta 60% más barato que un taxi",
      "Conductores verificados y calificados",
    ],
  },
  conductor: {
    key: "conductor",
    label: "Conductor",
    color: "#0066FF",
    gradient: "linear-gradient(135deg,#0066FF,#3B82F6)",
    glow: "rgba(0,102,255,0.40)",
    icon: Car,
    titulo: "Genera ingresos conduciendo",
    descripcion: "Aprovecha los asientos vacíos de tu carro y gana dinero en tus rutas habituales.",
    perks: [
      "Tú defines horario y precio",
      "Comparte gastos de gasolina",
      "Recibe pagos de forma segura",
    ],
  },
  admin: {
    key: "admin",
    label: "Administrador",
    color: "#7C3AED",
    gradient: "linear-gradient(135deg,#6D28D9,#7C3AED)",
    glow: "rgba(124,58,237,0.42)",
    icon: ShieldCheck,
    titulo: "Gestiona la plataforma",
    descripcion: "Control total de usuarios, viajes y métricas. Requiere el código de tu organización.",
    perks: [
      "Panel de control completo",
      "Gestión de usuarios y viajes",
      "Métricas en tiempo real",
    ],
    requiereCodigo: true,
  },
};

export const ROLE_ORDER: TipoCuenta[] = ["pasajero", "conductor", "admin"];
