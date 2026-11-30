import { Lead } from '../domain/lead';
import { LeadGateway } from './lead.gateway';

/** Envía la solicitud a una aplicación web de Google Apps Script (ver `apps-script/`). */
export class WebAppLeadGateway extends LeadGateway {
  readonly demo = false;

  constructor(
    private readonly url: string,
    private readonly request: typeof fetch = (...args) => fetch(...args),
  ) {
    super();
  }

  async send(lead: Lead): Promise<void> {
    // `text/plain` evita la consulta previa CORS, que Apps Script no responde.
    const response = await this.request(this.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(20_000),
    });
    const result = (await response.json()) as { ok?: boolean; error?: string };
    if (!response.ok || result.ok !== true) {
      throw new Error(result.error ?? `Respuesta ${response.status}`);
    }
  }
}
