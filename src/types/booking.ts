export type Screen = 'intro' | 'barbers' | 'services' | 'schedule' | 'review' | 'success';

export type ServiceIcon = 'scissors' | 'sparkles' | 'droplets' | 'zap' | 'crown' | 'leaf';

export interface Barber {
  id: string;
  name: string;
  specialty: string;
  photo: string;
  experience: string;
  rating: number;
  reviews: number;
  available: boolean;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  durationMin: number;
  price: number;
  icon: ServiceIcon;
  popular?: boolean;
}

export type DayPeriod = 'morning' | 'afternoon';

export interface TimeSlot {
  time: string;
  period: DayPeriod;
  available: boolean;
}

export interface DayAvailability {
  date: string;
  available: boolean;
  slots: TimeSlot[];
}

export interface AvailabilityResponse {
  days: DayAvailability[];
}

export interface BookingDraft {
  barberId: string | null;
  serviceIds: string[];
  date: string | null;
  time: string | null;
  customerName: string;
}

export interface CreateAppointmentInput {
  barberId: string;
  serviceIds: string[];
  date: string;
  time: string;
  customerName: string;
}

export interface AppointmentConfirmation {
  id: string;
  status: 'confirmed';
  barberId: string;
  serviceIds: string[];
  date: string;
  time: string;
  customerName: string;
  total: number;
  createdAt: string;
}

export type ConfirmStatus = 'idle' | 'submitting' | 'confirmed';
