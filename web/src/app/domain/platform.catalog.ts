import type { CampaignStatus, PlatformId } from '@shared/contract';

interface PlatformInfo {
  label: string;
  /** El color identifica a la plataforma y no cambia al filtrar. */
  color: string;
}

/** Al ser un `Record`, el compilador exige completar esta tabla si se añade una plataforma. */
export const PLATFORMS: Record<PlatformId, PlatformInfo> = {
  google: { label: 'Google Ads', color: 'var(--series-1)' },
  meta: { label: 'Meta Ads', color: 'var(--series-2)' },
  linkedin: { label: 'LinkedIn Ads', color: 'var(--series-3)' },
};

export const PLATFORM_IDS = Object.keys(PLATFORMS) as PlatformId[];

export const STATUS_LABELS: Record<CampaignStatus, string> = {
  active: 'Activa',
  paused: 'En pausa',
  ended: 'Finalizada',
};
