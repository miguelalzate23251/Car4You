"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type UserRole = "PASAJERO" | "CONDUCTOR" | "ADMIN";

interface ThemeConfig {
  accent: string;
  accentLight: string;
  accentDark: string;
  gradientStart: string;
  gradientEnd: string;
  roleColor: string;
}

interface ThemeContextType {
  role: UserRole | null;
  themeConfig: ThemeConfig;
  setRole: (role: UserRole) => void;
  getRoleLabel: (role: UserRole) => string;
}

const themeByRole: Record<UserRole, ThemeConfig> = {
  ADMIN: {
    accent: "#a78bfa",
    accentLight: "#c4b5fd",
    accentDark: "#7c3aed",
    gradientStart: "#a78bfa",
    gradientEnd: "#c084fc",
    roleColor: "purple",
  },
  CONDUCTOR: {
    accent: "#3b82f6",
    accentLight: "#60a5fa",
    accentDark: "#1e40af",
    gradientStart: "#3b82f6",
    gradientEnd: "#2563eb",
    roleColor: "blue",
  },
  PASAJERO: {
    accent: "#10b981",
    accentLight: "#34d399",
    accentDark: "#059669",
    gradientStart: "#10b981",
    gradientEnd: "#14b8a6",
    roleColor: "green",
  },
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const storedRole = localStorage.getItem("userRole") as UserRole | null;
    if (storedRole && themeByRole[storedRole]) {
      setRole(storedRole);
      updateCSSVariables(storedRole);
    }
    setMounted(true);
  }, []);

  const handleSetRole = (newRole: UserRole) => {
    setRole(newRole);
    localStorage.setItem("userRole", newRole);
    updateCSSVariables(newRole);
  };

  const updateCSSVariables = (selectedRole: UserRole) => {
    const config = themeByRole[selectedRole];
    const root = document.documentElement;

    root.style.setProperty("--accent-400", config.accent);
    root.style.setProperty("--accent-500", config.accent);
    root.style.setProperty("--accent-600", config.accentDark);
  };

  const getRoleLabel = (selectedRole: UserRole): string => {
    const labels: Record<UserRole, string> = {
      ADMIN: "Administrador",
      CONDUCTOR: "Conductor",
      PASAJERO: "Pasajero",
    };
    return labels[selectedRole];
  };

  const themeConfig = role ? themeByRole[role] : themeByRole.PASAJERO;

  if (!mounted) return <>{children}</>;

  return (
    <ThemeContext.Provider
      value={{
        role,
        themeConfig,
        setRole: handleSetRole,
        getRoleLabel,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme debe ser usado dentro de ThemeProvider");
  }
  return context;
}
