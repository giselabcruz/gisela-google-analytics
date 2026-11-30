import { Provider, EnvironmentProviders } from '@angular/core';
import { DashboardGateway } from './dashboard.gateway';
import { DemoDashboardGateway } from './demo-dashboard.gateway';

/** Origen de datos de la versión pública (GitHub Pages): solo demostración. */
export const dataProviders: (Provider | EnvironmentProviders)[] = [
  { provide: DashboardGateway, useClass: DemoDashboardGateway },
];
