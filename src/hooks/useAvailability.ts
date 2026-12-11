import { useCallback, useEffect, useMemo, useState } from 'react';
import { getAvailability } from '../services/api';
import type { AvailabilityResponse } from '../types/booking';

export function useAvailability(barberId: string | null, serviceIds: string[]) {
  const [data, setData] = useState<AvailabilityResponse | null>(null);
  const [loading, setLoading] = useState(Boolean(barberId));
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const serviceKey = useMemo(
    () => [...serviceIds].sort().join(','),
    [serviceIds],
  );

  useEffect(() => {
    if (!barberId) {
      setData(null);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    getAvailability(barberId, serviceKey ? serviceKey.split(',') : [])
      .then((response) => {
        if (active) setData(response);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'No pudimos consultar los horarios disponibles.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [barberId, reloadKey, serviceKey]);

  const retry = useCallback(() => {
    setReloadKey((value) => value + 1);
  }, []);

  return { data, loading, error, retry };
}
