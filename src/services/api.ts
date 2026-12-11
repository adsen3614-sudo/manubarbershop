import type {
  AppointmentConfirmation,
  AvailabilityResponse,
  Barber,
  CreateAppointmentInput,
  Service,
} from '../types/booking';
import {
  createAppointmentMock,
  fetchAvailabilityMock,
  fetchBarbersMock,
  fetchServicesMock,
} from './mockApi';

/**
 * ─────────────────────────────────────────────────────────────
 *  CAPA DE API CON RESPALDO AUTOMÁTICO
 *
 *  Usa VITE_API_URL (en local apunta por defecto a http://localhost:3000).
 *  Si Render está dormido, tarda demasiado o falla la red, cae
 *  automáticamente en los datos demo para no bloquear al usuario.
 *
 *  Para forzar solo mocks sin intentar red: VITE_USE_MOCKS=true
 * ─────────────────────────────────────────────────────────────
 */

const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
export const API_URL = (rawApiUrl || 'http://localhost:3000').replace(/\/$/, '');
export const USING_MOCK_API = import.meta.env.VITE_USE_MOCKS === 'true';

const GET_TIMEOUT_MS = 6000;
const POST_TIMEOUT_MS = 8000;

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(
  path: string,
  init?: RequestInit,
  timeoutMs = GET_TIMEOUT_MS,
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError(
      'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',
    );
  } finally {
    window.clearTimeout(timer);
  }

  if (!response.ok) {
    let message = 'Ocurrió un error inesperado. Inténtalo de nuevo.';

    try {
      const payload = (await response.json()) as { message?: string; error?: string };
      message = payload.message || payload.error || message;
    } catch {
      // La respuesta no era JSON (por ejemplo, página 502/503 de Render iniciando).
    }

    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

function shouldFallbackToMock(error: unknown): boolean {
  if (!(error instanceof ApiError)) return true;
  // Sin status = error de red o timeout; 404/5xx = servicio dormido o iniciando.
  return error.status === undefined || error.status === 404 || error.status >= 500;
}

async function withMockFallback<T>(
  remoteCall: () => Promise<T>,
  mockCall: () => Promise<T>,
  allowAnyErrorFallback = false,
): Promise<T> {
  if (USING_MOCK_API) return mockCall();

  try {
    return await remoteCall();
  } catch (error) {
    if (allowAnyErrorFallback || shouldFallbackToMock(error)) {
      return mockCall();
    }
    throw error;
  }
}

export async function getBarbers(): Promise<Barber[]> {
  return withMockFallback(
    () => request<Barber[]>('/barbers'),
    () => fetchBarbersMock(),
    true,
  );
}

export async function getServices(): Promise<Service[]> {
  return withMockFallback(
    () => request<Service[]>('/services'),
    () => fetchServicesMock(),
    true,
  );
}

export async function getAvailability(
  barberId: string,
  serviceIds: string[],
  days = 14,
): Promise<AvailabilityResponse> {
  const params = new URLSearchParams({
    barberId,
    serviceIds: serviceIds.join(','),
    days: String(days),
  });

  return withMockFallback(
    () => request<AvailabilityResponse>(`/availability?${params.toString()}`),
    () => fetchAvailabilityMock(barberId, serviceIds, days),
    true,
  );
}

export async function createAppointment(
  input: CreateAppointmentInput,
): Promise<AppointmentConfirmation> {
  return withMockFallback(
    () =>
      request<AppointmentConfirmation>(
        '/appointments',
        {
          method: 'POST',
          body: JSON.stringify(input),
        },
        POST_TIMEOUT_MS,
      ),
    () => createAppointmentMock(input),
  );
}
