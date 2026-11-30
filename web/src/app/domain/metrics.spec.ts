import { lastDays } from './date-range';
import { dailySeries, summarize } from './metrics';

const day = { spend: 10, impressions: 100, clicks: 5, conversions: 1 };

describe('métricas', () => {
  it('calcula las ratios sobre los totales', () => {
    const result = summarize([day, { spend: 30, impressions: 900, clicks: 5, conversions: 3 }]);

    expect(result.ctr).toBeCloseTo(0.01);
    expect(result.cpc).toBe(4);
    expect(result.cpa).toBe(10);
  });

  it('devuelve null en lugar de dividir entre cero', () => {
    expect(summarize([])).toMatchObject({ spend: 0, ctr: null, cpc: null, cpa: null });
  });

  it('rellena con ceros los días sin actividad y suma las campañas', () => {
    const campaign = {
      id: '1',
      platform: 'google' as const,
      name: 'A',
      status: 'active' as const,
      daily: [{ date: '2026-03-02', ...day }],
    };
    const series = dailySeries([campaign, { ...campaign, id: '2' }], {
      from: '2026-03-01',
      to: '2026-03-02',
    });

    expect(series.map((point) => point.spend)).toEqual([0, 20]);
  });

  it('el rango termina ayer y cruza meses correctamente', () => {
    expect(lastDays(7, new Date(2026, 2, 3))).toEqual({ from: '2026-02-24', to: '2026-03-02' });
  });
});
