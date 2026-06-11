import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    rules: {
      // Llamar setState directamente dentro de useEffect es un patrón válido
      // para inicializar estado desde fuentes externas (DOM, localStorage, fetch).
      "react-hooks/set-state-in-effect": "off",
      // Las deps exhaustivas son sugerencias, no errores en este proyecto.
      "react-hooks/exhaustive-deps": "warn",
      // any tipado queda como warning, no error.
      "@typescript-eslint/no-explicit-any": "warn",
      // Variables sin usar: warning suficiente.
      "@typescript-eslint/no-unused-vars": ["warn", { "argsIgnorePattern": "^_", "varsIgnorePattern": "^_" }],
    },
  },
]);

export default eslintConfig;
