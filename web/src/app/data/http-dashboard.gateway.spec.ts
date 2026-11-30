import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HttpDashboardGateway } from './http-dashboard.gateway';

describe('HttpDashboardGateway', () => {
  it('consulta nuestro servidor con el rango de fechas', () => {
    TestBed.configureTestingModule({
      providers: [HttpDashboardGateway, provideHttpClient(), provideHttpClientTesting()],
    });

    TestBed.inject(HttpDashboardGateway)
      .getDashboard({ from: '2026-01-01', to: '2026-01-31' })
      .subscribe();

    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/dashboard?from=2026-01-01&to=2026-01-31').flush({});
    http.verify();
  });
});
