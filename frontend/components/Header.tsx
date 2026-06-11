"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { logoutUser } from "@/app/actions/auth";
import { LogOut, User, ChevronDown, Moon, Sun } from "lucide-react";

interface HeaderProps {
  userName?: string;
  userRole?: string;
}

const roleLabels: Record<string, string> = {
  ADMIN: "Administrador",
  CONDUCTOR: "Conductor",
  PASAJERO: "Pasajero",
  ADMINISTRADOR: "Administrador",
  admin: "Administrador",
  conductor: "Conductor",
  pasajero: "Pasajero",
};

export default function Header({ userName = "Usuario", userRole = "pasajero" }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const saved = localStorage.getItem('theme');
    const shouldBeDark = saved !== 'light'; // Dark mode is default
    setIsDark(shouldBeDark);

    if (shouldBeDark) {
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
    }
  }, []);

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);

    if (newDark) {
      // Dark mode (remove light class)
      document.documentElement.classList.remove('light');
      localStorage.setItem('theme', 'dark');
    } else {
      // Light mode (add light class)
      document.documentElement.classList.add('light');
      localStorage.setItem('theme', 'light');
    }
  };

  const formattedRole = roleLabels[userRole || "pasajero"] || userRole || "Pasajero";

  const handleLogout = async () => {
    await logoutUser();
    router.push("/login");
  };

  const handleChangeAccount = () => {
    router.push("/login?logout=true");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-(--border) bg-(--surface)/80 backdrop-blur-lg">
      <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Left spacer */}
        <div />

        {/* Right section */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-lg text-(--text-secondary) hover:bg-(--bg-tertiary) hover:text-(--accent-500) transition-all duration-200"
            title={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            aria-label="Alternar tema"
          >
            {isDark ? (
              <Sun size={18} strokeWidth={2} />
            ) : (
              <Moon size={18} strokeWidth={2} />
            )}
          </button>

          <div className="w-px h-6 bg-(--border)" />

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-(--bg-tertiary) transition-all duration-200 group"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-(--accent-500) to-(--accent-600) flex items-center justify-center flex-shrink-0 group-hover:shadow-lg group-hover:shadow-(--accent-600)/30 transition-all duration-200">
                <User size={16} className="text-white" strokeWidth={2} />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-(--text) leading-tight">
                  {userName}
                </p>
                <p className="text-xs text-(--text-subtle) leading-tight">
                  {formattedRole}
                </p>
              </div>
              <ChevronDown
                size={16}
                className={`text-(--text-secondary) transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
              <div className="absolute right-0 mt-2 w-56 glass-panel rounded-xl overflow-hidden z-50 animate-fade-in shadow-xl">
                {/* User Info */}
                <div className="px-4 py-3 border-b border-(--border) bg-(--bg-tertiary)/50">
                  <p className="text-sm font-semibold text-(--text)">
                    {userName}
                  </p>
                  <p className="text-xs text-(--text-secondary) mt-0.5">
                    {userRole}
                  </p>
                </div>

                {/* Menu Items */}
                <nav className="py-2 px-2 space-y-1">
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      router.push("/dashboard/pasajero/perfil");
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-(--text-secondary) hover:bg-(--accent-600)/10 hover:text-(--accent-500) rounded-lg transition-all duration-200 group"
                    title="Editar tu perfil"
                  >
                    <User size={16} className="text-(--text-subtle) group-hover:text-(--accent-500)" />
                    <span>Editar Perfil</span>
                  </button>

                  <button
                    onClick={handleChangeAccount}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-(--text-secondary) hover:bg-(--bg-tertiary) hover:text-(--text) rounded-lg transition-all duration-200 group"
                  >
                    <User size={16} className="text-(--text-subtle) group-hover:text-(--accent-500)" />
                    <span>Cambiar Cuenta</span>
                  </button>

                  <div className="border-t border-(--border) my-1" />

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-(--text-secondary) hover:bg-(--danger)/10 hover:text-(--danger) rounded-lg transition-all duration-200 group"
                  >
                    <LogOut size={16} className="text-(--text-subtle) group-hover:text-(--danger)" />
                    <span>Cerrar Sesión</span>
                  </button>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
