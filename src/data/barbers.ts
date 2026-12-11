import type { Barber } from '../types/booking';

/**
 * Barbero del negocio. Las fotos viven en /public/images.
 * En producción también puedes apuntar `photo` a la URL que
 * devuelva tu API o tu CDN.
 */
export const BARBERS: Barber[] = [
  {
    id: 'manu-mendoza',
    name: 'Manu Mendoza',
    specialty: 'Cortes clásicos & barba',
    photo: '/images/barber-1.jpg',
    experience: 'Fundador de ManuBarbershop',
    rating: 4.9,
    reviews: 128,
    available: true,
  },
];
