import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as healthApi from '../../../api/healthApi';
import { SystemStatusPage } from './SystemStatusPage';

describe('SystemStatusPage', () => {
  it('exibe os metadados do serviço quando o endpoint /health responde UP', async () => {
    vi.spyOn(healthApi, 'fetchBackendHealth').mockResolvedValue({
      data: {
        status: 'UP',
        service: 'geofield-backend',
        version: '0.1.0-SNAPSHOT',
        timestamp: '2026-12-30T22:00:00Z',
      },
      telemetry: {
        cacheStatus: null,
        responseTimeMs: null,
      },
    });

    render(<SystemStatusPage />);

    expect(await screen.findByText('UP')).toBeInTheDocument();
    expect(screen.getByText('geofield-backend')).toBeInTheDocument();
    expect(screen.getByText('0.1.0-SNAPSHOT')).toBeInTheDocument();
  });

  it('exibe alerta amigável quando o backend está indisponível', async () => {
    vi.spyOn(healthApi, 'fetchBackendHealth').mockRejectedValue(
      new Error('Falha na comunicação com a API (HTTP 503).'),
    );

    render(<SystemStatusPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Backend indisponível no momento');
  });
});
