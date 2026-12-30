import type { ApiResult, CacheStatus, CacheTelemetry } from '../types/health';

const DEFAULT_API_BASE_URL = '/api/v1';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function resolveApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL as string | undefined;
  const base = configured && configured.trim().length > 0 ? configured.trim() : DEFAULT_API_BASE_URL;
  return base.endsWith('/') ? base.slice(0, -1) : base;
}

function extractTelemetry(headers: Headers): CacheTelemetry {
  const rawStatus = headers.get('X-Cache-Status');
  const cacheStatus: CacheStatus | null =
    rawStatus === 'HIT' || rawStatus === 'MISS' ? rawStatus : null;

  const rawTime = headers.get('X-Response-Time-Ms');
  const parsedTime = rawTime !== null ? Number(rawTime) : Number.NaN;
  const responseTimeMs = Number.isFinite(parsedTime) ? parsedTime : null;

  return { cacheStatus, responseTimeMs };
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResult<T>> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${resolveApiBaseUrl()}${normalizedPath}`;

  const headers = new Headers(init.headers);
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }

  const response = await fetch(url, {
    ...init,
    headers,
  });

  if (!response.ok) {
    throw new ApiError(
      `Falha na comunicação com a API (HTTP ${response.status}).`,
      response.status,
    );
  }

  const data = (await response.json()) as T;
  return {
    data,
    telemetry: extractTelemetry(response.headers),
  };
}
