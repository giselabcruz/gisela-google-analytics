import type { DashboardResponse, DateRange, PlatformReport } from '../../../shared/contract.ts';
import type { PlatformConnector } from '../connectors/platform-connector.ts';
import { UpstreamError } from '../http/fetch-json.ts';

export type Logger = (message: string, error: unknown) => void;

export class DashboardService {
  readonly #connectors: PlatformConnector[];
  readonly #currency: string;
  readonly #log: Logger;

  constructor(connectors: PlatformConnector[], currency: string, log: Logger = console.error) {
    this.#connectors = connectors;
    this.#currency = currency;
    this.#log = log;
  }

  async getDashboard(range: DateRange): Promise<DashboardResponse> {
    const platforms = await Promise.all(this.#connectors.map((c) => this.#report(c, range)));
    return { range, currency: this.#currency, platforms };
  }

  async #report(connector: PlatformConnector, range: DateRange): Promise<PlatformReport> {
    const { platform, source } = connector;
    try {
      return { platform, source, ok: true, campaigns: await connector.fetchCampaigns(range) };
    } catch (error) {
      this.#log(`Fallo en el conector ${platform}:`, error);
      // Solo se exponen mensajes controlados; el detalle queda en el registro del servidor.
      const message =
        error instanceof UpstreamError
          ? error.message
          : 'Error inesperado al consultar la plataforma.';
      return { platform, source, ok: false, error: message };
    }
  }
}
