# ManuBarbershop · Booking móvil para barbería

Aplicación web **mobile-first** de agendamiento de citas, con estética oscura, acentos naranja y un flujo de reserva en 4 pasos. Construida con React, TypeScript y Vite, con una capa de API desacoplada y datos demo listos para reemplazarse por un backend real.

## Flujo

1. **Inicio** — presentación de la barbería y acceso directo a la reserva.
2. **Barbero** — perfil de Manu Mendoza con foto, especialidad, rating y botón de agendar. Incluye ayuda por WhatsApp y una transición al seleccionar.
3. **Servicios** — selección múltiple, duración, precio, resumen del barbero y CTA fijo con el total.
4. **Día y hora** — próximos 14 días, horarios de mañana/tarde y estados no disponibles.
5. **Revisión y confirmación** — resumen completo, nombre del cliente, estados de confirmación y ticket final con botón **Volver a WhatsApp**.

## Inicio rápido

```bash
npm install
npm run dev
```

Abre `http://localhost:5173` en el navegador. Para probar como móvil, usa el modo dispositivo de DevTools (390 × 844 es una buena referencia).

```bash
npm run build     # verificación de TypeScript + build de producción
npm run preview   # previsualizar el build
```

## Personalización

| Qué cambiar | Dónde |
| --- | --- |
| Nombre, dirección, horarios, Instagram, moneda | `src/config/business.ts` |
| Número de WhatsApp real | `.env` → `VITE_WHATSAPP_NUMBER` |
| Barberos, especialidades y fotos | `src/data/barbers.ts` + `public/images/` |
| Servicios, precios y duraciones | `src/data/services.ts` |
| Fotos | `public/images/` (o URLs del backend/CDN) |
| Colores y tipografía | `src/styles/tokens.css` |

Copia `.env.example` a `.env`:

```env
VITE_WHATSAPP_NUMBER=584163596609
VITE_USE_MOCKS=true
VITE_API_URL=http://localhost:3001/api
```

> La marca, el WhatsApp, la moneda (USD) y el catálogo ya están configurados para ManuBarbershop. Revisa dirección, horarios, rating y fotos antes de publicar.

## Conectar el backend

La app consume datos únicamente a través de `src/services/api.ts`. Con `VITE_USE_MOCKS=true` usa `mockApi.ts`; para producción:

1. Define `VITE_USE_MOCKS=false`.
2. Define `VITE_API_URL` con la URL de tu API.
3. Implementa los endpoints documentados en [`docs/BACKEND.md`](docs/BACKEND.md).

```text
GET  /barbers
GET  /services
GET  /availability?barberId=…&serviceIds=…&days=14
POST /appointments
```

La interfaz no necesita cambios: los tipos viven en `src/types/booking.ts` y son el contrato entre UI y API.

## Estructura

```text
src/
├── components/       UI compartida (marca, header, CTA, errores)
├── config/           datos del negocio y constantes
├── data/             catálogo demo de barberos y servicios
├── hooks/
│   ├── useAvailability.ts
│   └── useBookingFlow.ts
├── screens/          una pantalla por paso del flujo
├── services/
│   ├── api.ts        capa de acceso a datos / backend
│   └── mockApi.ts    datos demo con latencia simulada
├── styles/           tokens, base, componentes y pantallas
├── types/            contratos TypeScript
└── utils/            fechas, moneda, duración y WhatsApp
```

## Detalles de UX

- Transiciones entre pasos con View Transitions API y fallback CSS.
- Animación de confirmación del barbero seleccionado.
- Con un solo barbero, su perfil queda preseleccionado y la tarjeta muestra **Continuar** sin saltarse la pantalla.
- Estados de carga, error y reintento.
- Horarios deshabilitados según día cerrado, día completo y horas pasadas.
- Barra de acción fija con resumen del total, día y hora.
- Comprobante final con folio y enlace de WhatsApp con el mensaje de la reserva precargado.
- Respeta `prefers-reduced-motion`.
- Diseño probado a 320 px, 390 px y escritorio (contenido centrado a 480 px).

## Notas

- Las imágenes locales son recursos de demostración. Reemplázalas por fotos propias con derechos de uso.
- El botón de WhatsApp abre `wa.me` con el número y mensaje configurados.
- La confirmación demo tarda ~1.5 s para mostrar el estado **Confirmando...**; el backend real puede tener su propio tiempo.
- La base de datos y el cálculo definitivo del total deben vivir en el backend, no en el cliente.
