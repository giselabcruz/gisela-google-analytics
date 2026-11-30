import type { DateRange } from './contract.ts';

/** Todos los días del rango, ambos incluidos. */
export function daysBetween({ from, to }: DateRange): string[] {
  const days: string[] = [];
  // Se opera en UTC para que los cambios de hora no dupliquen ni salten días.
  for (let time = Date.parse(from); time <= Date.parse(to); time += 86_400_000) {
    days.push(new Date(time).toISOString().slice(0, 10));
  }
  return days;
}
