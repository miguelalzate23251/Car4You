"use client";

import React, { useState, useEffect } from "react";
import HeaderDashboard from "@/components/HeaderDashboard";
import { NotificationsProvider } from "@/context/NotificationsContext";

export default function ConductorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [userName, setUserName] = useState("Conductor");
  const [userId, setUserId] = useState<number | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const meRes = await fetch("/api/me", { credentials: "include" });
        const meData = await meRes.json();
        if (meRes.ok && meData?.data?.nombre) {
          setUserName(meData.data.nombre);
          setUserId(Number(meData.data.userId));
        }
      } catch (err) {
        console.error("Error loading user:", err);
      }
    };
    init();
  }, []);

  return (
    <NotificationsProvider>
      <div className="min-h-screen">
        <HeaderDashboard userName={userName} userRole="conductor" userId={userId ?? undefined} />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </NotificationsProvider>
  );
}
