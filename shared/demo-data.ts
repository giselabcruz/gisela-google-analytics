/**
 * Datos de demostración. Los usan el servidor (plataformas sin credenciales)
 * y la versión pública estática, que no tiene servidor.
 */
import type { Campaign, CampaignStatus, DailyMetrics, DateRange, PlatformId } from './contract.ts';
import { daysBetween } from './dates.ts';

interface DemoProfile {
  name: string;
  status: CampaignStatus;
  /** Gasto medio diario. */
  budget: number;
  costPerClick: number;
  clickRate: number;
  conversionRate: number;
}

const profile = (
  name: string,
  status: CampaignStatus,
  budget: number,
  costPerClick: number,
  clickRate: number,
  conversionRate: number,
): DemoProfile => ({ name, status, budget, costPerClick, clickRate, conversionRate });

const PROFILES: Record<PlatformId, DemoProfile[]> = {
  google: [
    profile('Búsqueda · Marca', 'active', 45, 0.65, 0.082, 0.071),
    profile('Búsqueda · Servicios', 'active', 120, 2.4, 0.041, 0.038),
    profile('Display · Remarketing', 'paused', 30, 0.55, 0.006, 0.012),
  ],
  meta: [
    profile('Captación · Formulario', 'active', 70, 0.95, 0.014, 0.046),
    profile('Notoriedad · Vídeo', 'active', 40, 0.4, 0.009, 0.004),
    profile('Remarketing · Web', 'ended', 25, 0.8, 0.018, 0.032),
  ],
  linkedin: [
    profile('Contenido · Directivos', 'active', 85, 5.8, 0.0065, 0.062),
    profile('Evento · Seminario web', 'paused', 55, 4.9, 0.0058, 0.085),
  ],
};

/** Datos inventados pero estables: la misma fecha y campaña dan siempre las mismas cifras. */
export function demoCampaigns(platform: PlatformId, range: DateRange): Campaign[] {
  const dates = daysBetween(range);
  return PROFILES[platform].map((demo, index) => {
    const id = `demo-${platform}-${index + 1}`;
    return {
      id,
      platform,
      name: demo.name,
      status: demo.status,
      daily: dates.map((date) => simulateDay(demo, `${id}:${date}`, date)),
    };
  });
}

function simulateDay(demo: DemoProfile, seed: string, date: string): DailyMetrics {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  const weekendFactor = weekday === 0 || weekday === 6 ? 0.6 : 1;
  const vary = (salt: string) => 0.75 + hash(seed + salt) * 0.5;

  const spend = Math.round(demo.budget * weekendFactor * vary('spend') * 100) / 100;
  const clicks = Math.round((spend / demo.costPerClick) * vary('clicks'));
  return {
    date,
    spend,
    clicks,
    impressions: Math.round(clicks / (demo.clickRate * vary('ctr'))),
    conversions: Math.round(clicks * demo.conversionRate * vary('conv')),
  };
}

/** FNV-1a normalizado a [0, 1). */
function hash(text: string): number {
  let value = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    value = Math.imul(value ^ text.charCodeAt(i), 0x01000193);
  }
  return (value >>> 0) / 0x1_0000_0000;
}
