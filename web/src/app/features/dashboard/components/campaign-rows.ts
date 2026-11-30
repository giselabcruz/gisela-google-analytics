import type { Campaign, CampaignStatus } from '@shared/contract';
import { Summary, summarizeCampaigns } from '../../../domain/metrics';

export type CampaignRow = Omit<Campaign, 'daily'> & Summary;
export type SortKey = 'name' | 'spend' | 'clicks' | 'ctr' | 'conversions' | 'cpa';

export interface TableQuery {
  search: string;
  status: CampaignStatus | 'all';
  sort: SortKey;
  ascending: boolean;
}

export function queryCampaigns(campaigns: readonly Campaign[], query: TableQuery): CampaignRow[] {
  const search = query.search.trim().toLocaleLowerCase('es');
  const direction = query.ascending ? 1 : -1;
  return campaigns
    .filter((c) => query.status === 'all' || c.status === query.status)
    .filter((c) => c.name.toLocaleLowerCase('es').includes(search))
    .map((campaign) => ({
      id: campaign.id,
      platform: campaign.platform,
      name: campaign.name,
      status: campaign.status,
      ...summarizeCampaigns([campaign]),
    }))
    .sort((a, b) => {
      if (query.sort === 'name') return direction * a.name.localeCompare(b.name, 'es');
      const left = a[query.sort];
      const right = b[query.sort];
      // Los valores sin dato van siempre al final, sea cual sea el orden.
      if (left === null || right === null) return Number(left === null) - Number(right === null);
      return direction * (left - right);
    });
}
