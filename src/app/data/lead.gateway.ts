import { Lead } from '../domain/lead';

/** Puerto de salida de las solicitudes. La web no sabe dónde se guardan. */
export abstract class LeadGateway {
  /** `true` si no envía nada: la web lo avisa al visitante. */
  abstract readonly demo: boolean;
  /** Falla si no hay confirmación de que la solicitud se ha guardado. */
  abstract send(lead: Lead): Promise<void>;
}
