import { BUSINESS } from '../config/business';
import { BARBERS } from '../data/barbers';
import { SERVICES } from '../data/services';
import type {
  AvailabilityResponse,
  Barber,
  CreateAppointmentInput,
  DayPeriod,
  Service,
  TimeSlot,
} from '../types/booking';
import { addDays, toDateKey } from '../utils/format';

const SLOT_DEFINITIONS: Array<{ time: string; period: DayPeriod }> = [
  { time: '09:00', period: 'morning' },
  { time: '09:45', period: 'morning' },
  { time: '10:30', period: 'morning' },
  { time: '11:15', period: 'morning' },
  { time: '12:00', period: 'morning' },
  { time: '14:00', period: 'afternoon' },
  { time: '14:45', period: 'afternoon' },
  { time: '15:30', period: 'afternoon' },
  { time: '16:15', period: 'afternoon' },
  { time: '17:00', period: 'afternoon' },
  { time: '17:45', period: 'afternoon' },
  { time: '18:30', period: 'afternoon' },
  { time: '19:15', period: 'afternoon' },
];

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

function hashCode(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }
  return hash >>> 0;
}

function buildSlots(
  barberId: string,
  date: Date,
  dateKey: string,
  serviceKey: string,
  isClosed: boolean,
): TimeSlot[] {
  return SLOT_DEFINITIONS.map(({ time, period }) => {
    const [hour, minute] = time.split(':').map(Number);
    const slotDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      hour,
      minute,
    );
    const isPast = slotDate.getTime() <= Date.now() + 60 * 60 * 1000;
    const seed = hashCode(`${barberId}:${dateKey}:${time}:${serviceKey}`);
    const isRandomlyBlocked = seed % 6 === 0;

    return {
      time,
      period,
      available: !isClosed && !isPast && !isRandomlyBlocked,
    };
  });
}

/** Datos simulados. Reemplaza esta capa por tu API real. */
export async function fetchBarbersMock(): Promise<Barber[]> {
  await wait(420);
  return BARBERS.filter((barber) => barber.available);
}

export async function fetchServicesMock(): Promise<Service[]> {
  await wait(480);
  return SERVICES;
}

export async function fetchAvailabilityMock(
  barberId: string,
  serviceIds: string[],
  days = 14,
): Promise<AvailabilityResponse> {
  await wait(620);

  const today = new Date();
  const serviceKey = [...serviceIds].sort().join(',');
  const todayKey = toDateKey(today);

  return {
    days: Array.from({ length: days }, (_, index) => {
      const date = addDays(today, index);
      const dateKey = toDateKey(date);
      const isClosed = BUSINESS.closedWeekdays.includes(date.getDay());
      const isFullyBooked = index === 7;
      const slots = buildSlots(
        barberId,
        date,
        dateKey,
        serviceKey,
        isClosed || isFullyBooked,
      );

      return {
        date: dateKey,
        available:
          !isClosed &&
          !isFullyBooked &&
          dateKey >= todayKey &&
          slots.some((slot) => slot.available),
        slots,
      };
    }),
  };
}

export async function createAppointmentMock(input: CreateAppointmentInput) {
  await wait(1450);

  const chosenServices = SERVICES.filter((service) =>
    input.serviceIds.includes(service.id),
  );

  if (chosenServices.length === 0) {
    throw new Error('No encontramos los servicios seleccionados. Intenta de nuevo.');
  }

  if (!input.customerName.trim()) {
    throw new Error('Escribe el nombre del cliente para confirmar la cita.');
  }

  const total = chosenServices.reduce((sum, service) => sum + service.price, 0);
  const code = Math.random().toString(36).slice(2, 6).toUpperCase();

  return {
    id: `MBS-${code}`,
    status: 'confirmed' as const,
    barberId: input.barberId,
    serviceIds: input.serviceIds,
    date: input.date,
    time: input.time,
    customerName: input.customerName.trim(),
    total,
    createdAt: new Date().toISOString(),
  };
}
