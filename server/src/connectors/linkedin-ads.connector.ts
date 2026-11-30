import type { Campaign, CampaignStatus, DateRange } from '../../../shared/contract.ts';
import type { LinkedInAdsCredentials } from '../config/config.ts';
import { fetchJson, UpstreamError, type FetchFn } from '../http/fetch-json.ts';
import { CampaignBuilder, toNumber } from './campaign-builder.ts';
import type { PlatformConnector } from './platform-connector.ts';

const API_BASE = 'https://api.linkedin.com/rest';
/** LinkedIn retira cada versión mensual al cabo de un tiempo: revisar periódicamente. */
const API_VERSION = '202610';
/** `adAnalytics` no pagina y corta la respuesta en este número de filas. */
const ANALYTICS_LIMIT = 15_000;
const MAX_PAGES = 100;

interface AnalyticsRow {
  pivotValues: string[];
  dateRange: { start: { year: number; month: number; day: number } };
  costInLocalCurrency?: string;
  impressions?: number;
  clicks?: number;
  externalWebsiteConversions?: number;
  oneClickLeads?: number;
}

interface CampaignPage {
  elements: { id: number; name: string; status: string }[];
  metadata?: { nextPageToken?: string };
}

const STATUS: Record<string, CampaignStatus> = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  DRAFT: 'paused',
};

export class LinkedInAdsConnector implements PlatformConnector {
  readonly platform = 'linkedin';
  readonly source = 'live';
  readonly #credentials: LinkedInAdsCredentials;
  readonly #fetch: FetchFn;

  constructor(credentials: LinkedInAdsCredentials, fetchFn: FetchFn = fetch) {
    this.#credentials = credentials;
    this.#fetch = fetchFn;
  }

  async fetchCampaigns(range: DateRange): Promise<Campaign[]> {
    const [rows, campaigns] = await Promise.all([
      this.#fetchAnalytics(range),
      this.#fetchCampaignList(),
    ]);
    const campaignById = new Map(campaigns.map((c) => [String(c.id), c]));

    const builder = new CampaignBuilder();
    for (const row of rows) {
      const id = row.pivotValues[0]?.split(':').pop();
      if (!id) continue;
      const campaign = campaignById.get(id);
      const { year, month, day } = row.dateRange.start;
      builder.add(
        {
          id,
          platform: this.platform,
          name: campaign?.name ?? `Campaña ${id}`,
          status: STATUS[campaign?.status ?? ''] ?? 'ended',
        },
        {
          date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
          spend: toNumber(row.costInLocalCurrency),
          impressions: toNumber(row.impressions),
          clicks: toNumber(row.clicks),
          conversions: toNumber(row.externalWebsiteConversions) + toNumber(row.oneClickLeads),
        },
      );
    }
    return builder.build();
  }

  async #fetchAnalytics({ from, to }: DateRange): Promise<AnalyticsRow[]> {
    // La sintaxis Rest.li exige paréntesis sin codificar, así que no se usa URLSearchParams.
    const account = encodeURIComponent(`urn:li:sponsoredAccount:${this.#credentials.adAccountId}`);
    const url =
      `${API_BASE}/adAnalytics?q=analytics&pivot=CAMPAIGN&timeGranularity=DAILY` +
      `&dateRange=(start:${restliDate(from)},end:${restliDate(to)})` +
      `&accounts=List(${account})` +
      '&fields=pivotValues,dateRange,costInLocalCurrency,impressions,clicks,externalWebsiteConversions,oneClickLeads';

    const { elements } = await this.#get<{ elements: AnalyticsRow[] }>(url);
    if (elements.length >= ANALYTICS_LIMIT) {
      throw new UpstreamError('Demasiados resultados: reduce el rango de fechas.');
    }
    return elements;
  }

  async #fetchCampaignList(): Promise<CampaignPage['elements']> {
    const base = `${API_BASE}/adAccounts/${this.#credentials.adAccountId}/adCampaigns?q=search&pageSize=1000`;
    const campaigns: CampaignPage['elements'] = [];
    let pageToken: string | undefined;

    for (let page = 0; page < MAX_PAGES; page++) {
      const suffix = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : '';
      const response = await this.#get<CampaignPage>(base + suffix);
      campaigns.push(...response.elements);
      pageToken = response.metadata?.nextPageToken;
      if (!pageToken) return campaigns;
    }
    throw new UpstreamError('Demasiadas campañas en la cuenta.');
  }

  #get<T>(url: string): Promise<T> {
    return fetchJson<T>(this.#fetch, url, {
      headers: {
        Authorization: `Bearer ${this.#credentials.accessToken}`,
        'Linkedin-Version': API_VERSION,
        'X-Restli-Protocol-Version': '2.0.0',
      },
    });
  }
}

function restliDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return `(year:${year},month:${month},day:${day})`;
}
