import { BUSINESS, SUPPORT_MESSAGE } from '../config/business';
import type { AppointmentConfirmation, Barber, Service } from '../types/booking';
import { formatDateLong, formatMoney, formatTime } from './format';

function normalizePhone(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(message)}`;
}

export function buildSupportUrl(): string {
  return buildWhatsAppUrl(BUSINESS.whatsapp, SUPPORT_MESSAGE);
}

export function buildConfirmationMessage(
  appointment: AppointmentConfirmation,
  barber: Barber,
  services: Service[],
): string {
  const serviceList = services.map((service) => `• ${service.name}`).join('\n');
  return [
    `¡Hola ${BUSINESS.name}! Acabo de agendar una cita.`,
    '',
    `Folio: ${appointment.id}`,
    `Cliente: ${appointment.customerName}`,
    `Barbero: ${barber.name}`,
    `Fecha: ${formatDateLong(appointment.date)}`,
    `Hora: ${formatTime(appointment.time)}`,
    '',
    'Servicios:',
    serviceList,
    '',
    `Total: ${formatMoney(appointment.total)}`,
  ].join('\n');
}
