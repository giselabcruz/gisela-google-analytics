import type { Campaign } from '@shared/contract';
import { queryCampaigns } from './campaign-rows';
import { niceMax, smoothPath } from './chart-scale';

const campaign = (name: string, conversions: number): Campaign => ({
  id: name,
  platform: 'meta',
  name,
  status: 'active',
  daily: [{ date: '2026-03-01', spend: 10, impressions: 100, clicks: 5, conversions }],
});

describe('tabla de campañas', () => {
  const campaigns = [campaign('Alfa', 0), campaign('Beta', 5), campaign('Gamma', 2)];
  const base = { search: '', status: 'all', sort: 'cpa', ascending: true } as const;

  it('deja al final las campañas sin dato en ambos sentidos', () => {
    for (const ascending of [true, false]) {
      expect(queryCampaigns(campaigns, { ...base, ascending }).at(-1)?.name).toBe('Alfa');
    }
  });

  it('filtra por nombre sin distinguir mayúsculas', () => {
    expect(queryCampaigns(campaigns, { ...base, search: 'BET' }).map((r) => r.name)).toEqual([
      'Beta',
    ]);
  });

  it('redondea el máximo del eje', () => {
    expect([niceMax(0), niceMax(7), niceMax(230)]).toEqual([1, 10, 250]);
  });

  it('suaviza la línea sin salirse de los valores reales', () => {
    const path = smoothPath([
      { x: 0, y: 100 },
      { x: 25, y: 0 },
      { x: 50, y: 90 },
      { x: 75, y: 100 },
      { x: 100, y: 100 },
    ]);
    const ys = [...path.matchAll(/,(-?[\d.]+)/g)].map((match) => Number(match[1]));

    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(100);
  });
});
