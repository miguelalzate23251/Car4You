# Despliegue en la web (Vercel) — versión visual

Este proyecto se demuestra **funcionalmente en localhost** (backend Express + Oracle local).
Para cumplir el punto "aplicación desplegada en la web" publicamos el **frontend** en Vercel
como **vitrina visual**: la landing y las pantallas de login/registro/UI quedan accesibles en una
URL pública. Como el backend NO se publica, en la URL pública no hay datos reales (es lo acordado).

> La funcionalidad completa (login, CRUD admin, publicar/reservar/chatear) se muestra **en vivo en
> localhost** durante la sustentación. La URL de Vercel demuestra que la app está "en la web".

---

## Requisitos
- Cuenta de **GitHub** y cuenta de **Vercel** (gratis, se puede entrar con GitHub).

## Opción A — Desde GitHub (recomendada)

1. **Inicializa git y sube el repo** (desde `c:\Users\ma220\PPI_nextJs\car4you`):
   ```bash
   cd car4you
   git init
   git add .
   git commit -m "Car4You para despliegue"
   # crea un repo vacío en github.com y luego:
   git remote add origin https://github.com/<tu-usuario>/car4you.git
   git branch -M main
   git push -u origin main
   ```
   (El `.gitignore` ya excluye `node_modules`, `.next` y `.env*`, así que no subes secretos.)

2. **Importa en Vercel:** vercel.com → **Add New → Project** → elige el repo `car4you`.

3. **Configura el proyecto:**
   - **Root Directory:** `frontend`  (¡importante! es el subproyecto Next.js; en Vercel pulsa
     "Edit" junto a Root Directory y selecciona la carpeta `frontend`).
   - Framework: **Next.js** (se autodetecta). Build command y Output: por defecto.

4. **Variables de entorno** (Project → Settings → Environment Variables):
   - `AUTH_SECRET` = cualquier cadena aleatoria de ≥32 caracteres.
   - `NEXT_PUBLIC_BACKEND_URL` = `http://localhost:3001` (placeholder; sin backend público solo
     afecta a las páginas con datos, que quedan visuales).

5. **Deploy.** Vercel compila y te da una URL pública (p.ej. `https://car4you.vercel.app`).

## Opción B — Vercel CLI (sin GitHub)
```bash
npm i -g vercel
cd car4you/frontend
vercel        # primera vez: login + responder prompts (framework Next.js)
vercel --prod # despliegue de producción
```
Define las mismas variables de entorno cuando lo pida (o en el dashboard).

---

## Qué se verá en la URL pública
- ✅ **Landing** (`/`): completa y responsive (es estática).
- ✅ **Login / Registro**: se ven y validan en el cliente; el envío real necesita backend, así que
  no inicia sesión en la URL pública (es la vitrina visual).
- ⚠️ **Dashboards**: protegidos por sesión; sin backend no se entra desde la web. Se muestran
  **en localhost** durante la demo.

## Si el profesor exige datos reales en la URL pública (fuera de alcance acordado)
Habría que publicar también el backend (Render/Railway) y una BD accesible (Oracle Cloud Free o
un túnel tipo ngrok/cloudflared apuntando a tu Oracle local), y poner `NEXT_PUBLIC_BACKEND_URL`
a esa URL pública. Avísame y lo armamos.
