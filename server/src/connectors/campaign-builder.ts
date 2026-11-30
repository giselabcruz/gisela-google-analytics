import type { Campaign, DailyMetrics, Metrics } from '../../../shared/contract.ts';

type CampaignInfo = Omit<Campaign, 'daily'>;

/** Agrupa filas diarias (el formato de todas las APIs) en campañas. */
export class CampaignBuilder {
  readonly #campaigns = new Map<string, { info: CampaignInfo; days: Map<string, Metrics> }>();

  add(info: CampaignInfo, day: DailyMetrics): void {
    let entry = this.#campaigns.get(info.id);
    if (!entry) {
      entry = { info, days: new Map() };
      this.#campaigns.set(info.id, entry);
    }
    const previous = entry.days.get(day.date);
    entry.days.set(day.date, {
      spend: day.spend + (previous?.spend ?? 0),
      impressions: day.impressions + (previous?.impressions ?? 0),
      clicks: day.clicks + (previous?.clicks ?? 0),
      conversions: day.conversions + (previous?.conversions ?? 0),
    });
  }

  build(): Campaign[] {
    return [...this.#campaigns.values()].map(({ info, days }) => ({
      ...info,
      daily: [...days]
        .map(([date, metrics]) => ({ date, ...metrics }))
        .sort((a, b) => a.date.localeCompare(b.date)),
    }));
  }
}

/** Las APIs devuelven números como texto o los omiten cuando valen cero. */
export function toNumber(value: unknown): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}
