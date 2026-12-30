import { useCallback, useEffect, useState } from 'react';
import { fetchBackendHealth } from '../../../api/healthApi';
import type { CacheTelemetry, HealthResponse } from '../../../types/health';

export interface SystemHealthState {
  loading: boolean;
  health: HealthResponse | null;
  telemetry: CacheTelemetry | null;
  errorMessage: string | null;
  refresh: () => void;
}

export function useSystemHealth(): SystemHealthState {
  const [loading, setLoading] = useState<boolean>(true);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [telemetry, setTelemetry] = useState<CacheTelemetry | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const refresh = useCallback(() => {
    setLoading(true);
    setErrorMessage(null);
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchBackendHealth(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setHealth(result.data);
          setTelemetry(result.telemetry);
          setLoading(false);
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const message =
          error instanceof Error
            ? error.message
            : 'Não foi possível verificar o status do backend.';
        setHealth(null);
        setTelemetry(null);
        setErrorMessage(message);
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [reloadToken]);

  return { loading, health, telemetry, errorMessage, refresh };
}
