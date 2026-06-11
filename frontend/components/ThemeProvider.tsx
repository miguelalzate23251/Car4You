/**
 * ThemeProvider unificado.
 *
 * Re-exporta el provider real definido en `@/context/ThemeContext`, que aplica:
 *  - Tema por rol (admin / conductor / pasajero) vía CSS variables.
 *  - Persiste rol en localStorage.
 *
 * El layout principal monta este Provider envolviendo toda la app.
 * Para consumir el contexto desde cualquier componente cliente:
 *   import { useTheme } from "@/context/ThemeContext";
 */
export { ThemeProvider as default, useTheme } from "@/context/ThemeContext";
