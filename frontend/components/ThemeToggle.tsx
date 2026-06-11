"use client";
import { useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  const toggleTheme = () => {
    const current = theme ?? "dark";
    const nextTheme: Theme = current === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try {
      localStorage.setItem("theme", nextTheme);
      document.documentElement.classList.toggle("light", nextTheme === "light");
    } catch {
      // Theme preference is optional.
    }
  };

  if (theme === null) {
    return (
      <button
        type="button"
        onClick={() => {
          const saved = localStorage.getItem("theme") as Theme | null;
          const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
          const resolved: Theme =
            saved === "light" || saved === "dark" ? saved : prefersLight ? "light" : "dark";
          setTheme(resolved);
          document.documentElement.classList.toggle("light", resolved === "light");
        }}
        className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-white transition-all hover:border-white/20 hover:bg-white/10"
      >
        <span className="h-4 w-4" />
        <span className="w-20" />
      </button>
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-white transition-all hover:border-white/20 hover:bg-white/10"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      {isDark ? "Modo Claro" : "Modo Oscuro"}
    </button>
  );
}