import { CurrencyPipe, DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import type { Campaign } from '@shared/contract';
import { Analytics } from '../../../analytics/analytics';
import { PLATFORMS, STATUS_LABELS } from '../../../domain/platform.catalog';
import { queryCampaigns, SortKey, TableQuery } from './campaign-rows';

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: 'name', label: 'Campaña' },
  { key: 'spend', label: 'Inversión' },
  { key: 'clicks', label: 'Clics' },
  { key: 'ctr', label: 'CTR' },
  { key: 'conversions', label: 'Conversiones' },
  { key: 'cpa', label: 'Coste/conv.' },
];

@Component({
  selector: 'app-campaign-table',
  imports: [CurrencyPipe, DecimalPipe, PercentPipe],
  host: { class: 'card' },
  templateUrl: './campaign-table.html',
  styles: `
    :host {
      display: block;
      border-radius: var(--shape-b);
    }
    th button {
      padding: 0;
      border: 0;
      background: none;
      font-weight: inherit;
      cursor: pointer;
    }
    .meta {
      display: block;
      color: var(--text-muted);
      font-size: 0.78rem;
    }
  `,
})
export class CampaignTable {
  readonly campaigns = input.required<readonly Campaign[]>();
  readonly currency = input.required<string>();

  readonly #analytics = inject(Analytics);

  protected readonly columns = COLUMNS;
  protected readonly platforms = PLATFORMS;
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly query = signal<TableQuery>({
    search: '',
    status: 'all',
    sort: 'spend',
    ascending: false,
  });
  protected readonly rows = computed(() => queryCampaigns(this.campaigns(), this.query()));

  protected search(event: Event): void {
    const search = (event.target as HTMLInputElement).value;
    this.query.update((query) => ({ ...query, search }));
  }

  protected filterStatus(event: Event): void {
    const status = (event.target as HTMLSelectElement).value as TableQuery['status'];
    this.query.update((query) => ({ ...query, status }));
    this.#analytics.track('filtrar_estado', { estado: status });
  }

  /** Se mide al terminar de escribir, y sin enviar el texto buscado. */
  protected searchDone(): void {
    if (this.query().search.trim()) this.#analytics.track('buscar_campana', {});
  }

  protected sortBy(sort: SortKey): void {
    this.query.update((query) => ({
      ...query,
      sort,
      // Al repetir columna se invierte; los nombres empiezan de la A a la Z.
      ascending: query.sort === sort ? !query.ascending : sort === 'name',
    }));
    this.#analytics.track('ordenar_campanas', { columna: sort });
  }
}
