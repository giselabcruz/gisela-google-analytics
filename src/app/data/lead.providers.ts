import { Provider } from '@angular/core';
import { SITE } from '../site.config';
import { DemoLeadGateway } from './demo-lead.gateway';
import { LeadGateway } from './lead.gateway';
import { WebAppLeadGateway } from './web-app-lead.gateway';

export function createLeadGateway(endpoint: string): LeadGateway {
  const url = endpoint.trim();
  return url.startsWith('https://') ? new WebAppLeadGateway(url) : new DemoLeadGateway();
}

export const leadProviders: Provider[] = [
  { provide: LeadGateway, useFactory: () => createLeadGateway(SITE.leadEndpoint) },
];
