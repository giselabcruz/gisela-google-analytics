import type { DashboardResponse, DateRange } from '@shared/contract';
import { Observable } from 'rxjs';

/**
 * Puerto de datos. Las pantallas dependen de esta abstracción, no de HTTP,
 * así que se puede sustituir en pruebas o cambiar de origen sin tocarlas.
 */
export abstract class DashboardGateway {
  abstract getDashboard(range: DateRange): Observable<DashboardResponse>;
}
