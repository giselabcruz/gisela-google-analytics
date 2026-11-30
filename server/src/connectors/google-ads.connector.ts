import type { Campaign, CampaignStatus, DateRange } from '../../../shared/contract.ts';
import type { GoogleAdsCredentials } from '../config/config.ts';
import { fetchJson, type FetchFn } from '../http/fetch-json.ts';
import { CampaignBuilder, toNumber } from './campaign-builder.ts';
import type { PlatformConnector } from './platform-connector.ts';

const API_VERSION = 'v26';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
/** Margen para no usar un token a punto de caducar. */
const TOKEN_MARGIN_MS = 60_000;

interface SearchBatch {
  results?: {
    campaign: { id: string; name: string; status: string };
    segments: { date: string };
    metrics?: { costMicros?: string; impressions?: string; clicks?: string; conversions?: number };
  }[];
}

const STATUS: Record<string, CampaignStatus> = { ENABLED: 'active', PAUSED: 'paused' };

export class GoogleAdsConnector implements PlatformConnector {
  readonly platform = 'google';
  readonly source = 'live';
  readonly #credentials: GoogleAdsCredentials;
  readonly #fetch: FetchFn;
  #token: { value: string; expiresAt: number } | undefined;

  constructor(credentials: GoogleAdsCredentials, fetchFn: FetchFn = fetch) {
    this.#credentials = credentials;
    this.#fetch = fetchFn;
  }

  async fetchCampaigns({ from, to }: DateRange): Promise<Campaign[]> {
    // `from` y `to` llegan validados como AAAA-MM-DD (ver `date-range.ts`).
    const query = `
      SELECT campaign.id, campaign.name, campaign.status, segments.date,
             metrics.cost_micros, metrics.impressions, metrics.clicks, metrics.conversions
      FROM campaign
      WHERE segments.date BETWEEN '${from}' AND '${to}'`;

    const { customerId, loginCustomerId } = this.#credentials;
    const batches = await fetchJson<SearchBatch[]>(
      this.#fetch,
      `https://googleads.googleapis.com/${API_VERSION}/customers/${customerId}/googleAds:searchStream`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${await this.#accessToken()}`,
          'Content-Type': 'application/json',
          ...(loginCustomerId ? { 'login-customer-id': loginCustomerId } : {}),
        },
        body: JSON.stringify({ query }),
      },
    );

    const builder = new CampaignBuilder();
    for (const { campaign, segments, metrics } of batches.flatMap((batch) => batch.results ?? [])) {
      builder.add(
        {
          id: String(campaign.id),
          platform: this.platform,
          name: campaign.name,
          status: STATUS[campaign.status] ?? 'ended',
        },
        {
          date: segments.date,
          spend: toNumber(metrics?.costMicros) / 1_000_000,
          impressions: toNumber(metrics?.impressions),
          clicks: toNumber(metrics?.clicks),
          conversions: toNumber(metrics?.conversions),
        },
      );
    }
    return builder.build();
  }

  async #accessToken(): Promise<string> {
    if (this.#token && Date.now() < this.#token.expiresAt) {
      return this.#token.value;
    }
    const { clientId, clientSecret, refreshToken } = this.#credentials;
    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
    });
    const response = await fetchJson<{ access_token: string; expires_in: number }>(
      this.#fetch,
      TOKEN_URL,
      {
        method: 'POST',
        body,
      },
    );
    this.#token = {
      value: response.access_token,
      expiresAt: Date.now() + response.expires_in * 1000 - TOKEN_MARGIN_MS,
    };
    return this.#token.value;
  }
}
