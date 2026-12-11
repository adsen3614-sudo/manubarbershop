/**
 * ─────────────────────────────────────────────────────────────
 *  DATOS DEL NEGOCIO
 *  Reemplaza cada valor marcado con PLACEHOLDER por los datos
 *  reales de tu barbería. Este es el único archivo que necesitas
 *  tocar para personalizar la app.
 * ─────────────────────────────────────────────────────────────
 */

const envWhatsApp = import.meta.env.VITE_WHATSAPP_NUMBER;

export const BUSINESS = {
  name: 'ManuBarbershop',
  descriptor: 'Barber Shop',
  tagline: 'Cortes clásicos, actitud moderna.',
  sinceLabel: 'Reserva en línea',

  /* PLACEHOLDER: completa la dirección real de tu barbería */
  address: 'Dirección por confirmar',
  city: 'Venezuela',
  whatsapp: envWhatsApp || '584163596609',
  whatsappDisplay: '+58 416 359 6609',
  instagram: '@manubarbershop',
  instagramUrl: 'https://instagram.com/manubarbershop',

  /* PLACEHOLDER: horarios y reseñas reales */
  hoursLabel: 'Mar – Dom · 09:00 a 20:00',
  todayHoursLabel: 'Reservas abiertas · 09:00 a 20:00',
  rating: '4.9',
  reviewCount: 320,
  closedWeekdays: [1] as number[], // 0 = domingo, 1 = lunes…

  /* Formato regional usado en precios y fechas */
  currency: 'USD',
  locale: 'es-VE',
  timezone: 'America/Caracas',
} as const;

export const FLOW_STEPS = 4 as const;

/** Mensaje precargado del botón de ayuda. */
export const SUPPORT_MESSAGE = `Hola ${BUSINESS.name}, vengo de su app de citas. Me gustaría recibir ayuda para agendar una cita.`;
