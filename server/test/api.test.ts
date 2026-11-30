import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import type { DashboardResponse } from '../../shared/contract.ts';
import { loadConfig } from '../src/config/config.ts';
import { DemoConnector } from '../src/connectors/demo.connector.ts';
import type { PlatformConnector } from '../src/connectors/platform-connector.ts';
import { createApp } from '../src/http/app.ts';
import { DashboardService } from '../src/services/dashboard.service.ts';

const broken: PlatformConnector = {
  platform: 'meta',
  source: 'live',
  fetchCampaigns: async () => {
    throw new Error('detalle interno con secreto');
  },
};
const app = createApp(new DashboardService([new DemoConnector('google'), broken], 'EUR', () => {}));
let base = '';

before(async () => {
  await new Promise<void>((resolve) => app.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${(app.address() as AddressInfo).port}`;
});
after(() => app.close());

test('si una plataforma falla, las demás responden y no se filtra el detalle', async () => {
  const response = await fetch(`${base}/api/dashboard?from=2026-11-01&to=2026-11-07`);
  const text = await response.text();
  const body = JSON.parse(text) as DashboardResponse;

  assert.equal(response.status, 200);
  assert.deepEqual(
    body.platforms.map((p) => p.ok),
    [true, false],
  );
  assert.ok(!text.includes('secreto'));
});

test('rechaza rangos de fechas no válidos', async () => {
  for (const query of [
    '',
    '?from=2026-02-30&to=2026-03-01',
    '?from=2026-03-02&to=2026-03-01',
    '?from=2024-01-01&to=2026-01-01',
  ]) {
    const response = await fetch(`${base}/api/dashboard${query}`);
    assert.equal(response.status, 400, query);
  }
});

test('sin credenciales, todo queda en demostración', () => {
  const config = loadConfig({});
  assert.equal(config.google, undefined);
  assert.equal(config.meta, undefined);
  assert.equal(config.linkedin, undefined);
});

test('una configuración incompleta o con identificadores raros impide arrancar', () => {
  assert.throws(() => loadConfig({ META_ACCESS_TOKEN: 'x' }), /META_AD_ACCOUNT_ID/);
  assert.throws(
    () => loadConfig({ LINKEDIN_ACCESS_TOKEN: 'x', LINKEDIN_AD_ACCOUNT_ID: '1/../2' }),
    /solo números/,
  );
});
