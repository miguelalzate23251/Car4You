"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Car, Sun, Moon, ChevronLeft } from "lucide-react";

interface PublicHeaderProps {
  showBack?: boolean;
}

export default function PublicHeader({ showBack = true }: PublicHeaderProps) {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const htmlEl = document.documentElement;
    setIsDarkMode(!htmlEl.classList.contains("light"));
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleTheme = () => {
    const htmlEl = document.documentElement;
    if (isDarkMode) {
      htmlEl.classList.add("light");
      localStorage.setItem("theme", "light");
      setIsDarkMode(false);
    } else {
      htmlEl.classList.remove("light");
      localStorage.setItem("theme", "dark");
      setIsDarkMode(true);
    }
  };

  if (!mounted) return null;

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-(--bg)/90 backdrop-blur-2xl shadow-md border-b border-(--border)" : "bg-transparent"}`}>
      <div className="container flex items-center justify-between py-4">
        <div className="flex items-center gap-3">
          {showBack && (
            <Link href="/" className="p-2 rounded-lg hover:bg-(--bg-secondary) transition-colors" aria-label="Volver al inicio">
              <ChevronLeft className="w-5 h-5 text-(--text-secondary)" />
            </Link>
          )}
          <Link href="/" className="flex items-center gap-3 group" aria-label="Car4You inicio">
            <div className="h-9 w-9 rounded-xl flex items-center justify-center shadow-lg shadow-(--accent-600)/30 group-hover:scale-110 transition-transform duration-300" style={{ background: "var(--gradient-route)" }}>
              <Car className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold text-route" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>Car4You</span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={toggleTheme}
            className="p-2.5 rounded-xl bg-(--bg-secondary) border border-(--border) text-(--text-muted) hover:text-(--accent-500) hover:border-(--border-accent) transition-all duration-300 hover:scale-105 active:scale-95"
            aria-label={isDarkMode ? "Activar modo claro" : "Activar modo oscuro"}>
            {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link href="/registro" className="btn-base btn-route text-sm px-4 py-2">Registrarse</Link>
        </div>
      </div>
    </nav>
  );
}
