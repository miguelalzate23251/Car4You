import type { Metadata } from "next";
import DashboardShell from "../../components/DashboardShell";

export const metadata: Metadata = {
  title: "Dashboard | Car4You",
  description: "Panel de usuario Car4You",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
