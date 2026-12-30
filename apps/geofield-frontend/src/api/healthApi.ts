import type { ApiResult, HealthResponse } from '../types/health';
import { apiRequest } from './httpClient';

export function fetchBackendHealth(signal?: AbortSignal): Promise<ApiResult<HealthResponse>> {
  return apiRequest<HealthResponse>('/health', {
    method: 'GET',
    signal,
  });
}
