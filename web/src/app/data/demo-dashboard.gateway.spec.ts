import { firstValueFrom } from 'rxjs';
import { DemoDashboardGateway } from './demo-dashboard.gateway';

describe('DemoDashboardGateway', () => {
  it('devuelve las tres plataformas en demostración, sin llamar a ningún servidor', async () => {
    const range = { from: '2026-11-01', to: '2026-11-07' };

    const data = await firstValueFrom(new DemoDashboardGateway().getDashboard(range));

    expect(data.platforms.map((p) => [p.platform, p.source])).toEqual([
      ['google', 'demo'],
      ['meta', 'demo'],
      ['linkedin', 'demo'],
    ]);
    expect(data.platforms[0].ok && data.platforms[0].campaigns[0].daily).toHaveLength(7);
  });
});
