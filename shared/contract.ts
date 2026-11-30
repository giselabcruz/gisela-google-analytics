/**
 * Contrato entre el servidor y la web. Es la única definición de estos datos:
 * si cambia, el compilador señala todo lo que hay que actualizar en ambos lados.
 * Este archivo solo contiene tipos (se importa siempre con `import type`).
 */
export type PlatformId = 'google' | 'meta' | 'linkedin';

export type CampaignStatus = 'active' | 'paused' | 'ended';

/** `demo`: datos inventados. `live`: datos reales de la API de la plataforma. */
export type DataSource = 'demo' | 'live';

export interface DateRange {
  /** Fecha ISO `AAAA-MM-DD`, incluida. */
  from: string;
  /** Fecha ISO `AAAA-MM-DD`, incluida. */
  to: string;
}

export interface Metrics {
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
}

export interface DailyMetrics extends Metrics {
  date: string;
}

export interface Campaign {
  id: string;
  platform: PlatformId;
  name: string;
  status: CampaignStatus;
  daily: DailyMetrics[];
}

/** Resultado por plataforma: el fallo de una no impide ver las demás. */
export type PlatformReport =
  | {
      platform: PlatformId;
      source: DataSource;
      ok: true;
      campaigns: Campaign[];
    }
  | { platform: PlatformId; source: DataSource; ok: false; error: string };

export interface DashboardResponse {
  range: DateRange;
  /** Código ISO 4217. Todas las cuentas publicitarias deben usar esta moneda. */
  currency: string;
  platforms: PlatformReport[];
}

export interface ApiErrorBody {
  error: string;
}
