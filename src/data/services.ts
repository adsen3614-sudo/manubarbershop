import type { Service } from '../types/booking';

/**
 * Catálogo de servicios de ManuBarbershop.
 * Los precios están en USD, la moneda configurada en
 * src/config/business.ts.
 */
export const SERVICES: Service[] = [
  {
    id: 'corte-clasico',
    name: 'Corte clásico',
    description: 'Tijera, máquina y acabado a navaja.',
    durationMin: 45,
    price: 5,
    icon: 'scissors',
  },
  {
    id: 'corte-barba',
    name: 'Corte con barba',
    description: 'El combo completo: corte, perfilado y ritual de barba.',
    durationMin: 75,
    price: 6,
    icon: 'crown',
    popular: true,
  },
  {
    id: 'diseno-barba',
    name: 'Diseño de barba',
    description: 'Perfilado, textura y aceites para un acabado limpio.',
    durationMin: 30,
    price: 1,
    icon: 'droplets',
  },
  {
    id: 'perfilado',
    name: 'Perfilado',
    description: 'Líneas nítidas para mantener tu corte impecable.',
    durationMin: 20,
    price: 1,
    icon: 'zap',
  },
  {
    id: 'el-ritual',
    name: 'El ritual',
    description: 'Afeitado tradicional con toalla caliente y bálsamo.',
    durationMin: 50,
    price: 3,
    icon: 'sparkles',
  },
  {
    id: 'limpieza-facial',
    name: 'Limpieza facial',
    description: 'Exfoliación, vapor y mascarilla de carbón.',
    durationMin: 35,
    price: 2,
    icon: 'leaf',
  },
];
