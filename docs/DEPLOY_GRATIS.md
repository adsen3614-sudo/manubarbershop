# Guía para desplegar ManuBarbershop gratis (Render + Vercel)

Esta guía explica cómo subir tu proyecto a GitHub, desplegar el backend Node.js gratis en **Render** y desplegar el frontend gratis en **Vercel** para probar la app desde el teléfono en la calle.

---

## Antes de empezar

Necesitas cuentas gratuitas (sin tarjeta para los planes Free/Hobby) en:
1. [GitHub](https://github.com)
2. [Render](https://render.com)
3. [Vercel](https://vercel.com)

---

## Paso 1: Subir el proyecto a GitHub

1. Entra a GitHub y crea un repositorio nuevo (por ejemplo `manubarbershop`), sin marcar "Add a README".
2. Abre una terminal en la carpeta del proyecto (`C:\Users\manuel\Documents\app de manuel`) y ejecuta:

```bash
git init
git add .
git commit -m "ManuBarbershop listo para Render y Vercel"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/manubarbershop.git
git push -u origin main
```

> El archivo `.gitignore` ya evita subir `node_modules/`, `dist/` y archivos `.env` privados.

---

## Paso 2: Desplegar el Backend gratis en Render

1. Inicia sesión en [Render](https://dashboard.render.com) (puedes entrar con tu cuenta de GitHub).
2. Haz clic en **New +** → **Web Service**.
3. Conecta tu repositorio `manubarbershop` de GitHub.
4. Configura exactamente estos valores:
   - **Name:** `manubarbershop-api`
   - **Region:** la más cercana (por ejemplo `Oregon (US West)` o `Virginia (US East)`)
   - **Branch:** `main`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
5. En la sección **Environment Variables**, agrega:
   - `FRONTEND_URL` = `*` *(luego puedes cambiarlo por tu URL exacta de Vercel)*
   - `WHATSAPP_NUMBER` = `584163596609`
   - *(No hace falta agregar `PORT`; Render lo asigna automáticamente y `backend/index.js` usa `process.env.PORT || 3000`).*
6. (Opcional) En **Health Check Path** escribe `/health`.
7. Haz clic en **Create Web Service** y espera 1–2 minutos a que termine el despliegue.

> **Alternativa con Blueprint:** como el repo incluye [`render.yaml`](../render.yaml), también puedes ir en Render a **New +** → **Blueprint**, elegir tu repo y Render rellenará estos datos solo.

### Comprobar que el backend funciona
Render te dará una URL pública parecida a:
`https://manubarbershop-api.onrender.com`

Ábrela en el navegador agregando `/health`:
`https://manubarbershop-api.onrender.com/health`

Deberías ver un JSON con `"ok": true` y `"business": "ManuBarbershop"`.

---

## Paso 3: Desplegar el Frontend gratis en Vercel

1. Inicia sesión en [Vercel](https://vercel.com) (entra con GitHub).
2. Haz clic en **Add New...** → **Project** e importa tu repositorio `manubarbershop`.
3. Verifica la configuración del proyecto:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `./` *(la raíz del proyecto)*
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Abre **Environment Variables** y agrega estas 3 variables:
   - `VITE_API_URL` = `https://manubarbershop-api.onrender.com` *(usa la URL real que te dio Render, sin barra `/` al final)*
   - `VITE_WHATSAPP_NUMBER` = `584163596609`
   - `VITE_USE_MOCKS` = `false`
5. Haz clic en **Deploy** y espera ~1 minuto.

Vercel te entregará una URL pública (por ejemplo `https://manubarbershop.vercel.app`). El archivo [`vercel.json`](../vercel.json) ya evita errores 404 al recargar rutas.

---

## Paso 4: Ajustar CORS en Render (opcional recomendado)

Cuando ya tengas tu URL definitiva de Vercel, entra a tu servicio en Render → **Environment**:
1. Edita `FRONTEND_URL` y coloca tu dominio exacto de Vercel, por ejemplo:
   `https://manubarbershop.vercel.app`
2. Si también quieres probar en local contra el backend en la nube, puedes separarlos con coma:
   `https://manubarbershop.vercel.app,http://localhost:5173`
3. Guarda cambios (Render reiniciará el backend automáticamente).

---

## Paso 5: Probar en local (opcional antes o después)

En una terminal (Backend en puerto `3000`):
```bash
cd backend
npm start
```

En otra terminal (Frontend en puerto `5173`):
```bash
npm run dev
```

---

## Cómo se comporta en la calle (Plan gratuito de Render)

- En el plan **Free** de Render, el backend se "duerme" tras ~15 minutos sin tráfico y tarda unos **30–50 segundos** en despertar al recibir la primera visita.
- El frontend (`src/services/api.ts`) tiene **respaldo automático**:
  - Al abrir la app, intenta conectarse a `VITE_API_URL` (lo que también va despertando a Render).
  - Si Render está dormido, tarda demasiado o falla la conexión, el frontend cambia automáticamente al catálogo y confirmación local para que el cliente **siempre pueda generar su ticket y abrir WhatsApp (`https://wa.me/584163596609`)** sin quedarse bloqueado.
- Nota: este backend de pruebas guarda las citas temporalmente en memoria (si Render se reinicia o se duerme, la memoria se limpia). Cuando pases a producción definitiva, conecta una base de datos PostgreSQL siguiendo [`docs/BACKEND.md`](BACKEND.md).
