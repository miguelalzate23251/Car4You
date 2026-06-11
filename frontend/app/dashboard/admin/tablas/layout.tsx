import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gestión de Tablas | Car4You",
  description: "Administración de tablas tipo",
};

export default function TablasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
