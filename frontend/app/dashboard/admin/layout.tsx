import React from "react";

export const metadata = {
  title: "Dashboard - Admin | Car4You",
  description: "Panel administrativo - Métricas globales",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
