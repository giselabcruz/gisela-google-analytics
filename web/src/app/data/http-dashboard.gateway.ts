import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { DashboardResponse, DateRange } from '@shared/contract';
import { Observable } from 'rxjs';
import { DashboardGateway } from './dashboard.gateway';

/** Llama a nuestro servidor, nunca directamente a las plataformas: las credenciales viven allí. */
@Injectable()
export class HttpDashboardGateway extends DashboardGateway {
  readonly #http = inject(HttpClient);

  override getDashboard({ from, to }: DateRange): Observable<DashboardResponse> {
    return this.#http.get<DashboardResponse>('/api/dashboard', { params: { from, to } });
  }
}
