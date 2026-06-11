# 🎨 Sistema de Temas Dinámicos por Rol - Car4You

**Fecha:** 2026-05-27  
**Versión:** 1.0.0  
**Estado:** ✅ Implementado

---

## 📋 Descripción

Se implementó un sistema de temas dinámicos que cambia los colores de la aplicación según el rol del usuario:

- **👤 ADMIN** → Morado (#a78bfa)
- **🚗 CONDUCTOR** → Azul (#3b82f6)
- **👥 PASAJERO** → Verde (#10b981)

---

## 🎯 Qué se Implementó

### 1. **Context de Temas (ThemeContext)**
- Ubicación: `frontend/context/ThemeContext.tsx`
- Proporciona tema dinámico basado en el rol
- Actualiza variables CSS en tiempo real
- Sincroniza con localStorage

### 2. **Hooks de Autenticación**
- `frontend/hooks/useConductor.ts` - Hook para datos del conductor
- `frontend/hooks/useViajes.ts` - Hook para viajes del conductor
- `frontend/app/actions/auth.ts` - Acciones de login/registro

### 3. **Actualización del Formulario de Login**
- Guarda rol en localStorage cuando login es exitoso
- Normaliza el rol a formato legible (ADMIN, CONDUCTOR, PASAJERO)
- Redirige al dashboard correcto según rol

### 4. **Layout Principal**
- Envuelve aplicación con ThemeProvider dinámico
- Aplica colores automáticamente al cambiar de rol

---

## 🎨 Mapeo de Colores por Rol

### ADMIN (Morado)
```
- accent-400: #a78bfa
- accent-500: #a78bfa
- accent-600: #7c3aed
```

### CONDUCTOR (Azul)
```
- accent-400: #3b82f6
- accent-500: #3b82f6
- accent-600: #1e40af
```

### PASAJERO (Verde)
```
- accent-400: #10b981
- accent-500: #10b981
- accent-600: #059669
```

---

## 🚀 Cómo Funciona

### 1. **Login**
El usuario inicia sesión → Los datos se guardan en localStorage:
```javascript
localStorage.setItem("userId", user.id);
localStorage.setItem("userRole", "ADMIN"); // o CONDUCTOR o PASAJERO
localStorage.setItem("userName", user.nombre);
localStorage.setItem("userEmail", user.correo);
```

### 2. **Cambio de Tema**
El ThemeContext detecta el rol en localStorage y:
- Actualiza variables CSS
- Aplica colores a toda la aplicación
- Se sincroniza automáticamente

### 3. **Persistencia**
- El tema se mantiene incluso si el usuario recarga la página
- Se resetea cuando el usuario cierra sesión

---

## 📊 Variables CSS Dinámicas

Las siguientes variables se actualizan automáticamente:
```css
--accent-400  /* Color principal */
--accent-500  /* Color principal (mismo) */
--accent-600  /* Color oscuro */
--gradient-start  /* Gradiente inicio */
--gradient-end    /* Gradiente fin */
```

Todos los componentes que usan `var(--accent-*)` se actualizan automáticamente.

---

## ✅ Checklist de Implementación

- [x] Crear ThemeContext con lógica de temas por rol
- [x] Crear hooks para conductor y viajes
- [x] Crear acciones de autenticación
- [x] Actualizar formulario de login para guardar rol
- [x] Integrar ThemeProvider en layout
- [x] Sincronizar colores automáticamente

---

## 🔧 Próximos Pasos

1. **Resolver problema de carga en dashboard conductor**
   - Verificar endpoints de API
   - Optimizar queries a la BD

2. **Crear componente de perfil de usuario**
   - Mostrar rol actual
   - Mostrar tema aplicado
   - Botón para cambiar de rol (si es admin)

3. **Aplicar temas a más componentes**
   - HeaderDashboard
   - Sidebar
   - Modales
   - Cards

4. **Testing**
   - Probar con cada rol
   - Verificar persistencia de tema
   - Verificar cambio dinámico

---

## 📝 Archivos Creados/Modificados

### Creados:
- ✅ `frontend/context/ThemeContext.tsx`
- ✅ `frontend/hooks/useConductor.ts`
- ✅ `frontend/hooks/useViajes.ts`
- ✅ `frontend/app/actions/auth.ts`

### Modificados:
- ✅ `frontend/app/layout.tsx` - Añadido ThemeProvider
- ✅ `frontend/app/login/form.tsx` - Guardar rol en localStorage

---

## 🎓 Notas Técnicas

1. **Por qué se usa ThemeContext en lugar de CSS**
   - Permite cambios dinámicos sin recargar
   - Sincroniza con localStorage
   - Soporta cambios en tiempo real

2. **Por qué se normaliza el rol**
   - La BD puede devolver roles en diferentes formatos
   - ADMIN, CONDUCTOR, PASAJERO es el estándar
   - Evita inconsistencias

3. **Por qué se usa localStorage**
   - Persiste datos del usuario
   - No requiere llamadas adicionales a la API
   - Se sincroniza entre pestañas

---

## 🐛 Troubleshooting

### El tema no cambia
- Verificar que `userRole` esté en localStorage
- Verificar que el componente usa `var(--accent-*)`
- Verificar en DevTools si las variables CSS están actualizadas

### El rol no se guarda
- Verificar que `loginUser` devuelva el rol
- Verificar en la consola del navegador
- Verificar que localStorage esté habilitado

---

**Versión:** 1.0.0  
**Última actualización:** 2026-05-27  
**Estado:** ✅ Completado
