import { CurrencyPipe, DecimalPipe, PercentPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import type { DataSource, PlatformId } from '@shared/contract';
import type { Summary } from '../../../domain/metrics';
import { PLATFORMS } from '../../../domain/platform.catalog';

export type PlatformRow = Summary & { platform: PlatformId; source: DataSource; share: number };

@Component({
  selector: 'app-platform-table',
  imports: [CurrencyPipe, DecimalPipe, PercentPipe],
  host: { class: 'card' },
  template: `
    <div class="card-header"><h2>Comparativa por plataforma</h2></div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th scope="col">Plataforma</th>
            <th scope="col">Reparto de la inversión</th>
            <th scope="col">Inversión</th>
            <th scope="col">Clics</th>
            <th scope="col">CTR</th>
            <th scope="col">Conversiones</th>
            <th scope="col">Coste/conv.</th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.platform) {
            <tr>
              <td>
                <span class="dot" [style.background]="platforms[row.platform].color"></span>
                {{ platforms[row.platform].label }}
                <span class="badge">{{ row.source === 'demo' ? 'Demo' : 'API real' }}</span>
              </td>
              <td>
                <span class="track" aria-hidden="true">
                  <span
                    class="bar"
                    [style.width.%]="row.share * 100"
                    [style.background]="platforms[row.platform].color"
                  ></span>
                </span>
                <span class="share">{{ row.share | percent: '1.0-0' }}</span>
              </td>
              <td>{{ row.spend | currency: currency() }}</td>
              <td>{{ row.clicks | number }}</td>
              <td>{{ row.ctr === null ? '—' : (row.ctr | percent: '1.2-2') }}</td>
              <td>{{ row.conversions | number: '1.0-1' }}</td>
              <td>{{ row.cpa === null ? '—' : (row.cpa | currency: currency()) }}</td>
            </tr>
          } @empty {
            <tr>
              <td colspan="7">No hay datos para mostrar.</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    :host {
      display: block;
      border-radius: var(--shape-c);
    }
    .track {
      display: inline-block;
      width: 110px;
      height: 8px;
      vertical-align: middle;
    }
    .bar {
      display: block;
      height: 100%;
      border-radius: 999px;
    }
    .share {
      display: inline-block;
      min-width: 3.2rem;
    }
  `,
})
export class PlatformTable {
  readonly rows = input.required<readonly PlatformRow[]>();
  readonly currency = input.required<string>();
  protected readonly platforms = PLATFORMS;
}
