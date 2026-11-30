import { LeadGateway } from './lead.gateway';

/** Modo de prueba: simula la espera y no envía ni guarda ningún dato. */
export class DemoLeadGateway extends LeadGateway {
  readonly demo = true;

  send(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 600));
  }
}
