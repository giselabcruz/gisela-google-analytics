import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import type { DailyMetrics, Metrics } from '@shared/contract';
import { Analytics } from '../../../analytics/analytics';
import { niceMax, smoothPath } from './chart-scale';

const OPTIONS: { key: keyof Metrics; label: string }[] = [
  { key: 'spend', label: 'Inversión' },
  { key: 'clicks', label: 'Clics' },
  { key: 'conversions', label: 'Conversiones' },
];

/** Gráfico de líneas de una sola serie, sin librerías externas. */
@Component({
  selector: 'app-trend-chart',
  imports: [DatePipe, DecimalPipe],
  host: { class: 'card' },
  templateUrl: './trend-chart.html',
  styleUrl: './trend-chart.scss',
})
export class TrendChart {
  readonly series = input.required<readonly DailyMetrics[]>();
  readonly currency = input.required<string>();

  readonly #analytics = inject(Analytics);

  protected readonly options = OPTIONS;
  protected readonly metric = signal<keyof Metrics>('spend');
  protected readonly title = computed(
    () => OPTIONS.find((option) => option.key === this.metric())!.label,
  );
  protected readonly unit = computed(() => (this.metric() === 'spend' ? this.currency() : ''));

  /** Día señalado con el ratón o el teclado; se borra al cambiar los datos. */
  protected readonly active = linkedSignal<readonly DailyMetrics[], number | null>({
    source: this.series,
    computation: () => null,
  });

  protected readonly max = computed(() =>
    niceMax(Math.max(0, ...this.series().map((day) => day[this.metric()]))),
  );

  /** Coordenadas en porcentaje, para que el gráfico se adapte a cualquier ancho. */
  protected readonly points = computed(() => {
    const series = this.series();
    const last = Math.max(series.length - 1, 1);
    return series.map((day, index) => ({
      date: day.date,
      value: day[this.metric()],
      x: (index / last) * 100,
      y: 100 - (day[this.metric()] / this.max()) * 100,
    }));
  });

  protected readonly path = computed(() => smoothPath(this.points()));
  /** El mismo trazo cerrado contra la base, para el relleno. */
  protected readonly area = computed(() =>
    this.points().length ? `${this.path()} L100,100 L0,100 Z` : '',
  );

  protected readonly activePoint = computed(() => {
    const index = this.active();
    return index === null ? undefined : this.points()[index];
  });

  protected selectMetric(metric: keyof Metrics): void {
    this.metric.set(metric);
    this.#analytics.track('cambiar_metrica', { metrica: metric });
  }

  protected onTableToggle(event: Event): void {
    if ((event.target as HTMLDetailsElement).open) this.#analytics.track('ver_tabla_diaria', {});
  }

  protected onPointer(event: PointerEvent): void {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.#select(Math.round(((event.clientX - box.left) / box.width) * (this.points().length - 1)));
  }

  protected onKey(event: Event, step: number): void {
    event.preventDefault();
    const current = this.active();
    this.#select(current === null ? this.points().length - 1 : current + step);
  }

  #select(index: number): void {
    this.active.set(Math.min(Math.max(index, 0), this.points().length - 1));
  }
}
