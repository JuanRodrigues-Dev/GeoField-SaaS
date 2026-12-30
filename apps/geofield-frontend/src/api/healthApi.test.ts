import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchBackendHealth } from './healthApi';
import { ApiError } from './httpClient';

describe('fetchBackendHealth', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('retorna os dados de saúde e os headers de telemetria quando a API responde 200', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 'UP',
          service: 'geofield-backend',
          version: '0.1.0-SNAPSHOT',
          timestamp: '2026-12-30T22:00:00Z',
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'X-Cache-Status': 'HIT',
            'X-Response-Time-Ms': '4',
          },
        },
      ),
    );
    vi.stubGlobal('fetch', mockFetch);

    const result = await fetchBackendHealth();

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/health',
      expect.objectContaining({ method: 'GET' }),
    );
    expect(result.data.status).toBe('UP');
    expect(result.data.service).toBe('geofield-backend');
    expect(result.telemetry).toEqual({
      cacheStatus: 'HIT',
      responseTimeMs: 4,
    });
  });

  it('lança ApiError tipado quando a API retorna erro HTTP', async () => {
    const mockFetch = vi.fn().mockResolvedValue(new Response(null, { status: 503 }));
    vi.stubGlobal('fetch', mockFetch);

    await expect(fetchBackendHealth()).rejects.toBeInstanceOf(ApiError);
  });
});
