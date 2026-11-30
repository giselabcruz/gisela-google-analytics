/** Lógica de negocio pura: sin Angular ni HTTP, para poder probarla y reutilizarla. */
import type { Campaign, DailyMetrics, DateRange, Metrics } from '@shared/contract';
import { daysBetween } from '@shared/dates';

export const NO_METRICS: Readonly<Metrics> = {
  spend: 0,
  impressions: 0,
  clicks: 0,
  conversions: 0,
};

export interface Ratios {
  /** Clics / impresiones. `null` si no hay base para calcularlo. */
  ctr: number | null;
  /** Gasto / clics. */
  cpc: number | null;
  /** Gasto / conversiones. */
  cpa: number | null;
}

export type Summary = Metrics & Ratios;

export function sumMetrics(items: readonly Metrics[]): Metrics {
  return items.reduce<Metrics>(
    (total, item) => ({
      spend: total.spend + item.spend,
      impressions: total.impressions + item.impressions,
      clicks: total.clicks + item.clicks,
      conversions: total.conversions + item.conversions,
    }),
    { ...NO_METRICS },
  );
}

/** Las ratios se calculan siempre sobre totales: promediar ratios diarias daría un valor erróneo. */
export function summarize(items: readonly Metrics[]): Summary {
  const total = sumMetrics(items);
  return {
    ...total,
    ctr: divide(total.clicks, total.impressions),
    cpc: divide(total.spend, total.clicks),
    cpa: divide(total.spend, total.conversions),
  };
}

export function summarizeCampaigns(campaigns: readonly Campaign[]): Summary {
  return summarize(campaigns.flatMap((campaign) => campaign.daily));
}

/** Un punto por cada día del rango, con ceros donde no hubo actividad. */
export function dailySeries(campaigns: readonly Campaign[], range: DateRange): DailyMetrics[] {
  const byDate = new Map<string, DailyMetrics[]>();
  for (const day of campaigns.flatMap((campaign) => campaign.daily)) {
    const days = byDate.get(day.date);
    if (days) days.push(day);
    else byDate.set(day.date, [day]);
  }
  return daysBetween(range).map((date) => ({ date, ...sumMetrics(byDate.get(date) ?? []) }));
}

function divide(a: number, b: number): number | null {
  return b === 0 ? null : a / b;
}
