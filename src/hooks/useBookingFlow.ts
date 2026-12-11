import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BUSINESS } from '../config/business';
import { createAppointment, getBarbers, getServices } from '../services/api';
import type {
  AppointmentConfirmation,
  Barber,
  BookingDraft,
  ConfirmStatus,
  Screen,
  Service,
} from '../types/booking';
import { buildConfirmationMessage, buildSupportUrl, buildWhatsAppUrl } from '../utils/whatsapp';

const EMPTY_DRAFT: BookingDraft = {
  barberId: null,
  serviceIds: [],
  date: null,
  time: null,
  customerName: '',
};

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => unknown;
};

export function useBookingFlow() {
  const [screen, setScreen] = useState<Screen>('intro');
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [draft, setDraft] = useState<BookingDraft>(EMPTY_DRAFT);
  const [appointment, setAppointment] = useState<AppointmentConfirmation | null>(null);
  const [confirmStatus, setConfirmStatus] = useState<ConfirmStatus>('idle');
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const successTimer = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    setCatalogLoading(true);
    setCatalogError(null);

    Promise.all([getBarbers(), getServices()])
      .then(([nextBarbers, nextServices]) => {
        if (!active) return;
        setBarbers(nextBarbers);
        setServices(nextServices);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setCatalogError(
          error instanceof Error
            ? error.message
            : 'No pudimos cargar el equipo y los servicios.',
        );
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    return () => {
      if (successTimer.current !== null) {
        window.clearTimeout(successTimer.current);
      }
    };
  }, []);

  // Con un solo barbero lo dejamos preseleccionado sin saltarnos la pantalla.
  useEffect(() => {
    if (barbers.length !== 1) return;
    setDraft((current) =>
      current.barberId === barbers[0].id
        ? current
        : { ...current, barberId: barbers[0].id },
    );
  }, [barbers]);

  const navigate = useCallback((next: Screen) => {
    const update = () => {
      setScreen(next);
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const transitionDocument = document as ViewTransitionDocument;

    if (transitionDocument.startViewTransition && !reduceMotion) {
      transitionDocument.startViewTransition(() => {
        flushSync(update);
      });
    } else {
      update();
    }
  }, []);

  const startBooking = useCallback(() => {
    setConfirmError(null);
    setConfirmStatus('idle');
    navigate('barbers');
  }, [navigate]);

  const goBack = useCallback(() => {
    if (screen === 'review' && confirmStatus !== 'idle') return;

    const previousScreen: Partial<Record<Screen, Screen>> = {
      barbers: 'intro',
      services: 'barbers',
      schedule: 'services',
      review: 'schedule',
    };

    const previous = previousScreen[screen];
    if (previous) navigate(previous);
  }, [confirmStatus, navigate, screen]);

  const retryCatalog = useCallback(() => {
    setReloadKey((value) => value + 1);
  }, []);

  const selectBarber = useCallback(
    (barberId: string) => {
      setDraft((current) => {
        const changed = current.barberId !== barberId;
        return {
          ...current,
          barberId,
          date: changed ? null : current.date,
          time: changed ? null : current.time,
        };
      });
      setConfirmError(null);
      setConfirmStatus('idle');
      navigate('services');
    },
    [navigate],
  );

  const toggleService = useCallback((serviceId: string) => {
    setDraft((current) => {
      const isSelected = current.serviceIds.includes(serviceId);
      return {
        ...current,
        serviceIds: isSelected
          ? current.serviceIds.filter((id) => id !== serviceId)
          : [...current.serviceIds, serviceId],
        date: null,
        time: null,
      };
    });
    setConfirmError(null);
  }, []);

  const continueFromServices = useCallback(() => {
    if (draft.serviceIds.length > 0) navigate('schedule');
  }, [draft.serviceIds.length, navigate]);

  const selectDate = useCallback((date: string) => {
    setDraft((current) => ({
      ...current,
      date,
      time: current.date === date ? current.time : null,
    }));
  }, []);

  const selectTime = useCallback((time: string) => {
    setDraft((current) => ({ ...current, time }));
  }, []);

  const continueFromSchedule = useCallback(() => {
    if (draft.date && draft.time) navigate('review');
  }, [draft.date, draft.time, navigate]);

  const setCustomerName = useCallback((customerName: string) => {
    setDraft((current) => ({ ...current, customerName }));
    setConfirmError(null);
  }, []);

  const selectedBarber = useMemo(
    () => barbers.find((barber) => barber.id === draft.barberId),
    [barbers, draft.barberId],
  );

  const selectedServices = useMemo(
    () => services.filter((service) => draft.serviceIds.includes(service.id)),
    [draft.serviceIds, services],
  );

  const total = useMemo(
    () => selectedServices.reduce((sum, service) => sum + service.price, 0),
    [selectedServices],
  );

  const totalDuration = useMemo(
    () => selectedServices.reduce((sum, service) => sum + service.durationMin, 0),
    [selectedServices],
  );

  const confirmAppointment = useCallback(async () => {
    if (
      confirmStatus !== 'idle' ||
      !draft.barberId ||
      !draft.date ||
      !draft.time ||
      draft.customerName.trim().length < 2
    ) {
      return;
    }

    setConfirmStatus('submitting');
    setConfirmError(null);

    try {
      const confirmed = await createAppointment({
        barberId: draft.barberId,
        serviceIds: draft.serviceIds,
        date: draft.date,
        time: draft.time,
        customerName: draft.customerName.trim(),
      });

      setAppointment(confirmed);
      setConfirmStatus('confirmed');

      successTimer.current = window.setTimeout(() => {
        navigate('success');
      }, 950);
    } catch (error) {
      setConfirmStatus('idle');
      setConfirmError(
        error instanceof Error
          ? error.message
          : 'No pudimos confirmar la cita. Inténtalo de nuevo.',
      );
    }
  }, [
    confirmStatus,
    draft.barberId,
    draft.customerName,
    draft.date,
    draft.serviceIds,
    draft.time,
    navigate,
  ]);

  const resetBooking = useCallback(() => {
    if (successTimer.current !== null) {
      window.clearTimeout(successTimer.current);
      successTimer.current = null;
    }
    const singleBarberId = barbers.length === 1 ? barbers[0].id : null;
    setDraft({ ...EMPTY_DRAFT, barberId: singleBarberId });
    setAppointment(null);
    setConfirmStatus('idle');
    setConfirmError(null);
    navigate('barbers');
  }, [barbers, navigate]);

  const supportUrl = useMemo(() => buildSupportUrl(), []);

  const confirmationUrl = useMemo(() => {
    if (!appointment || !selectedBarber) return supportUrl;
    return buildWhatsAppUrl(
      BUSINESS.whatsapp,
      buildConfirmationMessage(appointment, selectedBarber, selectedServices),
    );
  }, [appointment, selectedBarber, selectedServices, supportUrl]);

  return {
    screen,
    barbers,
    services,
    catalogLoading,
    catalogError,
    draft,
    selectedBarber,
    selectedServices,
    total,
    totalDuration,
    appointment,
    confirmStatus,
    confirmError,
    supportUrl,
    confirmationUrl,
    startBooking,
    goBack,
    retryCatalog,
    selectBarber,
    toggleService,
    continueFromServices,
    selectDate,
    selectTime,
    continueFromSchedule,
    setCustomerName,
    confirmAppointment,
    resetBooking,
  };
}
