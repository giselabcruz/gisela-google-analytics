import type { DateRange } from '../../../shared/contract.ts';

const DAY_MS = 86_400_000;
export const MAX_RANGE_DAYS = 366;

export class ValidationError extends Error {
  override name = 'ValidationError';
}

export function parseDateRange(from: string | null, to: string | null): DateRange {
  if (!isIsoDate(from) || !isIsoDate(to)) {
    throw new ValidationError('Indica "from" y "to" con formato AAAA-MM-DD.');
  }
  if (from > to) {
    throw new ValidationError('"from" no puede ser posterior a "to".');
  }
  if ((Date.parse(to) - Date.parse(from)) / DAY_MS >= MAX_RANGE_DAYS) {
    throw new ValidationError(`El rango máximo es de ${MAX_RANGE_DAYS} días.`);
  }
  return { from, to };
}

function isIsoDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value);
  // Descarta fechas imposibles como 2026-02-30.
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value);
}
