/** Parámetros UTM de la dirección: dicen de qué anuncio o enlace llegó la visita. */
export const CAMPAIGN_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const;

export type Campaign = Partial<Record<(typeof CAMPAIGN_KEYS)[number], string>>;

export function readCampaign(query: string): Campaign {
  const params = new URLSearchParams(query);
  const campaign: Campaign = {};
  for (const key of CAMPAIGN_KEYS) {
    const value = params.get(key)?.trim().slice(0, 100);
    if (value) campaign[key] = value;
  }
  return campaign;
}
