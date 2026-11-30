import { Injectable } from '@angular/core';
import type { DashboardResponse, DateRange } from '@shared/contract';
import { demoCampaigns } from '@shared/demo-data';
import { Observable, of } from 'rxjs';
import { PLATFORM_IDS } from '../domain/platform.catalog';
import { DashboardGateway } from './dashboard.gateway';

/** Genera los datos en el navegador, para publicar la web sin servidor ni credenciales. */
@Injectable()
export class DemoDashboardGateway extends DashboardGateway {
  override getDashboard(range: DateRange): Observable<DashboardResponse> {
    return of({
      range,
      currency: 'EUR',
      platforms: PLATFORM_IDS.map((platform) => ({
        platform,
        source: 'demo' as const,
        ok: true as const,
        campaigns: demoCampaigns(platform, range),
      })),
    });
  }
}
