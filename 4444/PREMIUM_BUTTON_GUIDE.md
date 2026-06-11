# 🎨 Guía del Componente PremiumButton

## Descripción

El componente `PremiumButton` es un botón moderno y premium que incluye efectos visuales impactantes:

- ✨ **Multi-layer glow effect** - Resplandor multicapa dinámico
- 💫 **Shimmer animation** - Efecto de brillo recorrido
- 🎯 **Scale animation** - Crece al pasar el mouse
- 🌟 **Floating particles** - Partículas flotantes animadas
- 🎪 **Shadow glow** - Sombra que brilla y resplandece
- ⏱️ **Smooth transitions** - Transiciones fluidas de 300-500ms

## Ubicación

```
frontend/components/PremiumButton.tsx
```

## Uso Básico

### Importar el componente:

```tsx
import PremiumButton from "@/components/PremiumButton";
```

### Uso en formularios:

```tsx
<PremiumButton
  type="submit"
  disabled={loading}
  loading={loading}
  variant="primary"
>
  Iniciar Sesión
</PremiumButton>
```

## Props

| Prop | Tipo | Valores | Descripción |
|------|------|---------|-------------|
| `children` | `React.ReactNode` | - | Contenido del botón |
| `variant` | `string` | `primary`, `secondary`, `danger`, `success` | Estilo del botón (por defecto: `primary`) |
| `loading` | `boolean` | - | Muestra spinner de carga (por defecto: `false`) |
| `icon` | `React.ReactNode` | - | Ícono a mostrar (opcional) |
| `className` | `string` | - | Clases CSS adicionales (opcional) |
| `disabled` | `boolean` | - | Desactiva el botón |
| Cualquier prop de `HTMLButtonElement` | - | - | Props estándar de botón |

## Variantes

### Primary (Por defecto)
```tsx
<PremiumButton variant="primary">
  Iniciar Sesión
</PremiumButton>
```
- Color: Accent (Azul/Violeta)
- Glow: `rgba(99, 102, 241, 0.5)`

### Secondary
```tsx
<PremiumButton variant="secondary">
  Registrarse
</PremiumButton>
```
- Color: Violet
- Glow: `rgba(147, 51, 234, 0.5)`

### Danger (Para acciones peligrosas)
```tsx
<PremiumButton variant="danger">
  Eliminar
</PremiumButton>
```
- Color: Red
- Glow: `rgba(239, 68, 68, 0.5)`

### Success
```tsx
<PremiumButton variant="success">
  Guardar
</PremiumButton>
```
- Color: Green
- Glow: `rgba(34, 197, 94, 0.5)`

## Con Iconos

```tsx
import { LogIn, UserPlus, Trash2, Save } from "lucide-react";

// Con ícono
<PremiumButton icon={<LogIn className="h-5 w-5" />}>
  Iniciar Sesión
</PremiumButton>

// Con loading (el ícono se oculta y muestra spinner)
<PremiumButton 
  loading={loading}
  icon={<Save className="h-5 w-5" />}
>
  Guardar
</PremiumButton>
```

## Estado de Carga

```tsx
const [loading, setLoading] = useState(false);

<PremiumButton
  type="submit"
  disabled={loading}
  loading={loading}
  icon={<LogIn className="h-5 w-5" />}
>
  {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
</PremiumButton>
```

Cuando `loading={true}`:
- Muestra un spinner animado
- El botón se desactiva automáticamente
- Se oculta el ícono

## Efectos Visuales Explicados

### Glow Effect
El botón tiene múltiples capas de brillo:
1. **Capa exterior** - Blur de 2xl a 3xl en hover
2. **Capa media** - Blur xl con opacidad variable
3. **Sombra** - Shadow de 40px en el color del variant

### Shimmer Animation
Un brillo recorre el botón de izquierda a derecha:
- Duración: 2 segundos
- Solo visible en hover
- Suave transición de opacidad

### Scale Animation
El botón crece 5% al pasar el mouse:
```css
group-hover:scale-105
```

### Particle Effect
Una pequeña partícula brilla en la esquina derecha:
- Pulse animation de 1.5 segundos
- Gradiente de color según el variant
- Efecto flotante

## Ejemplos Reales del Proyecto

### Login Form
```tsx
// frontend/app/login/form.tsx
<PremiumButton
  type="submit"
  disabled={loading}
  loading={loading}
  icon={!loading && <LogIn className="h-5 w-5" />}
  variant="primary"
>
  {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
</PremiumButton>
```

### Register Form
```tsx
// frontend/app/registro/form.tsx
<PremiumButton
  type="submit"
  disabled={loading}
  loading={loading}
  icon={!loading && <UserPlus className="h-5 w-5" />}
  variant="secondary"
>
  {loading ? "Registrando..." : "Registrarse"}
</PremiumButton>
```

### Home Navigation
```tsx
// frontend/app/page.tsx
<Link href="/login">
  <PremiumButton variant="primary">
    Iniciar Sesión
  </PremiumButton>
</Link>
```

## Personalización

### Agregar estilos personalizados

```tsx
<PremiumButton
  className="text-lg"
  variant="primary"
>
  Botón Más Grande
</PremiumButton>
```

### Cambiar duración de animación

Modifica los archivos CSS dentro del componente:
```tsx
animationDuration: "3s" // Cambia 2s a 3s
```

## Tips de Diseño

1. **Usa `primary` para acciones principales** (Iniciar sesión, Registrarse, Guardar)
2. **Usa `secondary` para acciones alternativas** (Opciones secundarias)
3. **Usa `danger` para acciones destructivas** (Eliminar, Cancelar)
4. **Usa `success` para confirmaciones** (Completado, Éxito)
5. **Siempre incluye un ícono relevante** cuando sea posible
6. **Mantén el texto corto y directo** (máximo 2-3 palabras)

## Accesibilidad

El componente mantiene:
- ✅ Atributos `aria-*` completos
- ✅ Estados `disabled` apropiados
- ✅ Tamaño mínimo de 44x44px (recomendado)
- ✅ Contraste de colores WCAG AA
- ✅ Transiciones reducidas respetadas (prefers-reduced-motion)

## Rendimiento

- 🚀 Sin dependencias externas (solo React)
- 💪 Animations en CSS (no JavaScript)
- 📦 Tamaño final: ~3KB (minificado)
- ♻️ Re-renders optimizados con `group` de Tailwind

## Compatibilidad

- ✅ React 18+
- ✅ Next.js 13+
- ✅ Tailwind CSS 3+
- ✅ Todos los navegadores modernos

---

**Última actualización:** 2026-05-23  
**Versión:** 1.0.0
