import { computed, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import type { PlatformId } from '@shared/contract';
import { Analytics } from '../../analytics/analytics';
import { DashboardGateway } from '../../data/dashboard.gateway';
import { lastDays, RangePreset } from '../../domain/date-range';
import { dailySeries, summarizeCampaigns } from '../../domain/metrics';
import { PLATFORM_IDS } from '../../domain/platform.catalog';

/** Fecha actual inyectable, para que las pruebas sean deterministas. */
export const TODAY = new InjectionToken<() => Date>('TODAY', {
  providedIn: 'root',
  factory: () => () => new Date(),
});

/** Estado de la pantalla: pocas señales de entrada y todo lo demás derivado. */
@Injectable()
export class DashboardStore {
  readonly #gateway = inject(DashboardGateway);
  readonly #today = inject(TODAY);
  readonly #analytics = inject(Analytics);

  readonly #preset = signal<RangePreset>(30);
  readonly #selected = signal<ReadonlySet<PlatformId>>(new Set(PLATFORM_IDS));

  readonly preset = this.#preset.asReadonly();
  readonly selected = this.#selected.asReadonly();
  readonly range = computed(() => lastDays(this.#preset(), this.#today()));

  readonly #resource = rxResource({
    params: () => this.range(),
    stream: ({ params }) => this.#gateway.getDashboard(params),
  });

  readonly loading = this.#resource.isLoading;
  readonly failed = computed(() => this.#resource.status() === 'error');
  readonly data = computed(() => (this.#resource.hasValue() ? this.#resource.value() : undefined));
  readonly currency = computed(() => this.data()?.currency ?? 'EUR');

  readonly #visibleReports = computed(() =>
    (this.data()?.platforms ?? []).filter((report) => this.#selected().has(report.platform)),
  );

  readonly failures = computed(() => this.#visibleReports().filter((report) => !report.ok));
  readonly hasDemoData = computed(() =>
    this.#visibleReports().some((report) => report.source === 'demo'),
  );
  readonly campaigns = computed(() =>
    this.#visibleReports().flatMap((report) => (report.ok ? report.campaigns : [])),
  );
  readonly totals = computed(() => summarizeCampaigns(this.campaigns()));

  readonly series = computed(() => {
    const data = this.data();
    return data ? dailySeries(this.campaigns(), data.range) : [];
  });

  readonly platformRows = computed(() => {
    const totalSpend = this.totals().spend;
    return this.#visibleReports().flatMap((report) => {
      if (!report.ok) return [];
      const summary = summarizeCampaigns(report.campaigns);
      return {
        platform: report.platform,
        source: report.source,
        share: totalSpend ? summary.spend / totalSpend : 0,
        ...summary,
      };
    });
  });

  setPreset(preset: RangePreset): void {
    this.#preset.set(preset);
    this.#analytics.track('cambiar_periodo', { dias: preset });
  }

  /** Siempre queda al menos una plataforma seleccionada. */
  togglePlatform(platform: PlatformId): void {
    const next = new Set(this.#selected());
    if (!next.delete(platform)) next.add(platform);
    if (!next.size) return;
    this.#selected.set(next);
    this.#analytics.track('filtrar_plataforma', {
      plataforma: platform,
      visible: next.has(platform),
    });
  }

  reload(): void {
    this.#resource.reload();
    this.#analytics.track('actualizar_datos', {});
  }
}
