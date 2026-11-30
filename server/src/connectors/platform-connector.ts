import type { Campaign, DataSource, DateRange, PlatformId } from '../../../shared/contract.ts';

/**
 * Puerto que implementa cada plataforma publicitaria.
 * Para añadir una nueva: crear un conector y registrarlo en `registry.ts`.
 */
export interface PlatformConnector {
  readonly platform: PlatformId;
  readonly source: DataSource;
  fetchCampaigns(range: DateRange): Promise<Campaign[]>;
}
