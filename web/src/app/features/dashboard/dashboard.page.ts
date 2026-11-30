import { CurrencyPipe, DatePipe, DecimalPipe, PercentPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { PLATFORMS } from '../../domain/platform.catalog';
import { CampaignTable } from './components/campaign-table';
import { Filters } from './components/filters';
import { KpiCard } from './components/kpi-card';
import { PlatformTable } from './components/platform-table';
import { TrendChart } from './components/trend-chart';
import { DashboardStore } from './dashboard.store';

/** Componente contenedor: conecta el estado con componentes de presentación. */
@Component({
  selector: 'app-dashboard-page',
  imports: [
    CampaignTable,
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    Filters,
    KpiCard,
    PercentPipe,
    PlatformTable,
    TrendChart,
  ],
  providers: [DashboardStore],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
})
export class DashboardPage {
  protected readonly store = inject(DashboardStore);
  protected readonly platforms = PLATFORMS;
}
