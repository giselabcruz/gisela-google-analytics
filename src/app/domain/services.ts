export const SERVICE_IDS = ['rgpd', 'nis2', 'iso27001', 'firewall'] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];

export const SERVICE_NAMES: Record<ServiceId, string> = {
  rgpd: 'Auditoría RGPD',
  nis2: 'Preparación NIS2',
  iso27001: 'Auditoría ISO 27001',
  firewall: 'Firewall audito',
};

/** Devuelve los servicios sin repetidos y siempre en el orden del catálogo. */
export function sortServices(services: Iterable<ServiceId>): ServiceId[] {
  const chosen = new Set(services);
  return SERVICE_IDS.filter((id) => chosen.has(id));
}
