import { provideHttpClient } from '@angular/common/http';
import { Provider, EnvironmentProviders } from '@angular/core';
import { DashboardGateway } from './dashboard.gateway';
import { HttpDashboardGateway } from './http-dashboard.gateway';

/**
 * Origen de datos con servidor. La configuración de compilación `pages`
 * sustituye este archivo por `data.providers.pages.ts`.
 */
export const dataProviders: (Provider | EnvironmentProviders)[] = [
  provideHttpClient(),
  { provide: DashboardGateway, useClass: HttpDashboardGateway },
];
