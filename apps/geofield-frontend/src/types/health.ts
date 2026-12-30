export type CacheStatus = 'HIT' | 'MISS';

export interface CacheTelemetry {
  cacheStatus: CacheStatus | null;
  responseTimeMs: number | null;
}

export interface ApiResult<T> {
  data: T;
  telemetry: CacheTelemetry;
}

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  timestamp: string;
}
