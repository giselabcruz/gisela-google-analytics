import { ServiceId, sortServices } from './services';

export interface CheckItem {
  id: string;
  text: string;
  service: ServiceId;
}

/** Autochequeo orientativo: no mide el cumplimiento, solo sugiere de qué hablar. */
export const CHECK_ITEMS: readonly CheckItem[] = [
  {
    id: 'registro',
    service: 'rgpd',
    text: 'Tenemos al día el registro de actividades de tratamiento.',
  },
  {
    id: 'brechas',
    service: 'rgpd',
    text: 'Sabemos qué hacer en las 72 horas que siguen a una brecha de datos.',
  },
  {
    id: 'riesgos',
    service: 'nis2',
    text: 'Hemos analizado por escrito los riesgos de nuestros sistemas.',
  },
  {
    id: 'politica',
    service: 'iso27001',
    text: 'Tenemos una política de seguridad aprobada y la revisamos.',
  },
  {
    id: 'firewall',
    service: 'firewall',
    text: 'Alguien revisa las reglas del firewall al menos una vez al año.',
  },
];

export function pendingItems(done: ReadonlySet<string>): CheckItem[] {
  return CHECK_ITEMS.filter((item) => !done.has(item.id));
}

export function suggestedServices(done: ReadonlySet<string>): ServiceId[] {
  return sortServices(pendingItems(done).map((item) => item.service));
}
