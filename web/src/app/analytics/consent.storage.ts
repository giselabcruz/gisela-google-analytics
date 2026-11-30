export type Consent = 'granted' | 'denied';

const KEY = 'audito.consentimiento-analitica';
/** Pasado este plazo se vuelve a preguntar (la guía de la AEPD recomienda no superar 24 meses). */
const MAX_AGE_MS = 365 * 86_400_000;

export function readConsent(now = Date.now()): Consent | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as {
      value: Consent;
      at: number;
    } | null;
    const valid = saved && (saved.value === 'granted' || saved.value === 'denied');
    return valid && now - saved.at < MAX_AGE_MS ? saved.value : null;
  } catch {
    return null;
  }
}

export function saveConsent(value: Consent, now = Date.now()): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ value, at: now }));
  } catch {
    // Sin almacenamiento disponible, la decisión dura lo que dure la visita.
  }
}
