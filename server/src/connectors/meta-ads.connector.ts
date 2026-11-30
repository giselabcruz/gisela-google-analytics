import type { Campaign, CampaignStatus, DateRange } from '../../../shared/contract.ts';
import type { MetaAdsCredentials } from '../config/config.ts';
import { fetchJson, UpstreamError, type FetchFn } from '../http/fetch-json.ts';
import { CampaignBuilder, toNumber } from './campaign-builder.ts';
import type { PlatformConnector } from './platform-connector.ts';

const API_ORIGIN = 'https://graph.facebook.com';
const API_VERSION = 'v26.0';
const MAX_PAGES = 100;

interface Page<T> {
  data: T[];
  paging?: { next?: string };
}

interface InsightRow {
  campaign_id: string;
  campaign_name: string;
  date_start: string;
  spend?: string;
  impressions?: string;
  clicks?: string;
  actions?: { action_type: string; value: string }[];
}

const STATUS: Record<string, CampaignStatus> = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  IN_PROCESS: 'paused',
  WITH_ISSUES: 'paused',
  ARCHIVED: 'ended',
};

export class MetaAdsConnector implements PlatformConnector {
  readonly platform = 'meta';
  readonly source = 'live';
  readonly #credentials: MetaAdsCredentials;
  readonly #fetch: FetchFn;

  constructor(credentials: MetaAdsCredentials, fetchFn: FetchFn = fetch) {
    this.#credentials = credentials;
    this.#fetch = fetchFn;
  }

  async fetchCampaigns({ from, to }: DateRange): Promise<Campaign[]> {
    const account = `act_${this.#credentials.adAccountId}`;
    const [insights, statuses] = await Promise.all([
      this.#fetchAll<InsightRow>(`${account}/insights`, {
        level: 'campaign',
        fields: 'campaign_id,campaign_name,spend,impressions,clicks,actions',
        time_range: JSON.stringify({ since: from, until: to }),
        time_increment: '1',
        limit: '500',
      }),
      this.#fetchAll<{ id: string; effective_status: string }>(`${account}/campaigns`, {
        fields: 'id,effective_status',
        effective_status: JSON.stringify(Object.keys(STATUS)),
        limit: '500',
      }),
    ]);

    const statusById = new Map(statuses.map((c) => [c.id, STATUS[c.effective_status]]));
    const builder = new CampaignBuilder();
    for (const row of insights) {
      builder.add(
        {
          id: row.campaign_id,
          platform: this.platform,
          name: row.campaign_name,
          status: statusById.get(row.campaign_id) ?? 'ended',
        },
        {
          date: row.date_start,
          spend: toNumber(row.spend),
          impressions: toNumber(row.impressions),
          clicks: toNumber(row.clicks),
          conversions: toNumber(
            row.actions?.find((a) => a.action_type === this.#credentials.conversionAction)?.value,
          ),
        },
      );
    }
    return builder.build();
  }

  async #fetchAll<T>(path: string, params: Record<string, string>): Promise<T[]> {
    let url: URL | undefined = new URL(`${API_ORIGIN}/${API_VERSION}/${path}`);
    url.search = new URLSearchParams(params).toString();
    const items: T[] = [];

    for (let page = 0; url; page++) {
      if (page >= MAX_PAGES) {
        throw new UpstreamError('Demasiados resultados: reduce el rango de fechas.');
      }
      const response: Page<T> = await fetchJson<Page<T>>(this.#fetch, url, {
        headers: { Authorization: `Bearer ${this.#credentials.accessToken}` },
      });
      items.push(...response.data);
      url = response.paging?.next ? new URL(response.paging.next) : undefined;
      // El token nunca debe viajar a un dominio distinto del de Meta.
      if (url && url.origin !== API_ORIGIN) {
        throw new UpstreamError('La API devolvió un enlace de paginación inesperado.');
      }
    }
    return items;
  }
}
