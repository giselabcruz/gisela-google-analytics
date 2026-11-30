import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GoogleAdsConnector } from '../src/connectors/google-ads.connector.ts';
import { LinkedInAdsConnector } from '../src/connectors/linkedin-ads.connector.ts';
import { MetaAdsConnector } from '../src/connectors/meta-ads.connector.ts';
import type { FetchFn } from '../src/http/fetch-json.ts';

const range = { from: '2026-11-01', to: '2026-11-02' };

/** `fetch` falso: responde según la URL y guarda las peticiones recibidas. */
function fakeFetch(respond: (url: string) => unknown) {
  const calls: { url: string; init: RequestInit | undefined }[] = [];
  const fetchFn: FetchFn = async (input, init) => {
    calls.push({ url: String(input), init });
    return new Response(JSON.stringify(respond(String(input))));
  };
  return { fetchFn, calls };
}

test('Google Ads: convierte micros, mapea estados y reutiliza el token', async () => {
  const { fetchFn, calls } = fakeFetch((url) =>
    url.includes('oauth2')
      ? { access_token: 'token', expires_in: 3600 }
      : [
          {
            results: [
              {
                campaign: { id: '1', name: 'Marca', status: 'ENABLED' },
                segments: { date: '2026-11-01' },
                metrics: {
                  costMicros: '12500000',
                  impressions: '1000',
                  clicks: '50',
                  conversions: 3,
                },
              },
            ],
          },
        ],
  );
  const connector = new GoogleAdsConnector(
    {
      clientId: 'a',
      clientSecret: 'b',
      refreshToken: 'c',
      customerId: '123',
      loginCustomerId: undefined,
    },
    fetchFn,
  );

  const [campaign] = await connector.fetchCampaigns(range);
  await connector.fetchCampaigns(range);

  assert.equal(campaign?.status, 'active');
  assert.deepEqual(campaign?.daily, [
    { date: '2026-11-01', spend: 12.5, impressions: 1000, clicks: 50, conversions: 3 },
  ]);
  assert.equal(calls.filter((c) => c.url.includes('oauth2')).length, 1);
});

test('Meta Ads: sigue la paginación y cuenta solo la acción configurada', async () => {
  const row = (date: string) => ({
    campaign_id: '9',
    campaign_name: 'Leads',
    date_start: date,
    spend: '10.5',
    impressions: '200',
    clicks: '8',
    actions: [
      { action_type: 'link_click', value: '8' },
      { action_type: 'lead', value: '2' },
    ],
  });
  const { fetchFn } = fakeFetch((url) => {
    if (url.includes('/campaigns')) return { data: [{ id: '9', effective_status: 'PAUSED' }] };
    return url.includes('after=x')
      ? { data: [row('2026-11-02')] }
      : { data: [row('2026-11-01')], paging: { next: 'https://graph.facebook.com/next?after=x' } };
  });
  const connector = new MetaAdsConnector(
    { accessToken: 't', adAccountId: '1', conversionAction: 'lead' },
    fetchFn,
  );

  const [campaign] = await connector.fetchCampaigns(range);

  assert.equal(campaign?.status, 'paused');
  assert.deepEqual(
    campaign?.daily.map((d) => d.conversions),
    [2, 2],
  );
});

test('Meta Ads: no envía el token a un dominio ajeno', async () => {
  const { fetchFn, calls } = fakeFetch(() => ({
    data: [],
    paging: { next: 'https://example.com/robar' },
  }));
  const connector = new MetaAdsConnector(
    { accessToken: 't', adAccountId: '1', conversionAction: 'lead' },
    fetchFn,
  );

  await assert.rejects(connector.fetchCampaigns(range), /paginación inesperado/);
  assert.ok(calls.every((c) => !c.url.includes('example.com')));
});

test('LinkedIn Ads: combina métricas con nombres de campaña paginados', async () => {
  const { fetchFn, calls } = fakeFetch((url) => {
    if (url.includes('adAnalytics')) {
      return {
        elements: [
          {
            pivotValues: ['urn:li:sponsoredCampaign:7'],
            dateRange: { start: { year: 2026, month: 11, day: 1 } },
            costInLocalCurrency: '30.2',
            impressions: 500,
            clicks: 4,
            externalWebsiteConversions: 1,
            oneClickLeads: 2,
          },
        ],
      };
    }
    return url.includes('pageToken=p2')
      ? { elements: [{ id: 7, name: 'Directivos', status: 'ACTIVE' }] }
      : { elements: [], metadata: { nextPageToken: 'p2' } };
  });
  const connector = new LinkedInAdsConnector({ accessToken: 't', adAccountId: '55' }, fetchFn);

  const [campaign] = await connector.fetchCampaigns(range);

  assert.equal(campaign?.name, 'Directivos');
  assert.equal(campaign?.daily[0]?.conversions, 3);
  const analytics = calls.find((c) => c.url.includes('adAnalytics'))!;
  assert.match(analytics.url, /dateRange=\(start:\(year:2026,month:11,day:1\)/);
  assert.match(analytics.url, /accounts=List\(urn%3Ali%3AsponsoredAccount%3A55\)/);
});
