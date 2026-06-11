'use client';

import { useEffect, useState, useCallback, useRef } from 'react';

export function useTheme() {
  const [isDark, setIsDark] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const initRef = useRef(false);

  // Aplicar tema al DOM
  const applyThemeToDom = useCallback((dark: boolean) => {
    if (typeof document === 'undefined') return;
    const html = document.documentElement;

    // Usar requestAnimationFrame para asegurar que el cambio se aplica
    requestAnimationFrame(() => {
      if (dark) {
        html.classList.add('dark');
      } else {
        html.classList.remove('dark');
      }
    });
  }, []);

  // Guardar en localStorage
  const saveThemePreference = useCallback((dark: boolean) => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('theme', dark ? 'dark' : 'light');
      }
    } catch (e) {
      console.error('Failed to save theme:', e);
    }
  }, []);

  // Inicializar tema (solo una vez)
  useEffect(() => {
    // Prevenir múltiples inicializaciones
    if (initRef.current) return;
    initRef.current = true;

    try {
      if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
        setIsLoaded(true);
        return;
      }

      // Leer preferencia guardada
      const saved = localStorage.getItem('theme');

      // Si hay preferencia guardada, usarla
      if (saved === 'dark' || saved === 'light') {
        const shouldBeDark = saved === 'dark';
        setIsDark(shouldBeDark);
        applyThemeToDom(shouldBeDark);
      } else {
        // Si no hay preferencia, detectar del sistema
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setIsDark(prefersDark);
        applyThemeToDom(prefersDark);
        saveThemePreference(prefersDark);
      }
    } catch (e) {
      console.error('Theme init error:', e);
    } finally {
      setIsLoaded(true);
    }
  }, [applyThemeToDom, saveThemePreference]);

  // Toggle tema con estado correctamente actualizado
  const toggleTheme = useCallback(() => {
    setIsDark(prevDark => {
      const newDark = !prevDark;

      // Aplicar cambio al DOM
      applyThemeToDom(newDark);

      // Guardar preferencia
      saveThemePreference(newDark);

      return newDark;
    });
  }, [applyThemeToDom, saveThemePreference]);

  return {
    isDark,
    toggleTheme,
    isLoaded
  };
}
