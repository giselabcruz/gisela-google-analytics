import type { DateRange } from '@shared/contract';

export const RANGE_PRESETS = [7, 30, 90] as const;
export type RangePreset = (typeof RANGE_PRESETS)[number];

/** Últimos `days` días completos: termina ayer, porque hoy aún tiene datos parciales. */
export function lastDays(days: number, today: Date): DateRange {
  const shift = (offset: number) =>
    toIsoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset));
  return { from: shift(days), to: shift(1) };
}

function toIsoDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
