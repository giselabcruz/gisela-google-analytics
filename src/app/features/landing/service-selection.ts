import { Injectable, signal } from '@angular/core';
import { ServiceId, sortServices } from '../../domain/services';

/** Servicios elegidos: lo comparten las tarjetas, el autochequeo y el formulario. */
@Injectable({ providedIn: 'root' })
export class ServiceSelection {
  readonly #selected = signal<ServiceId[]>([]);
  readonly selected = this.#selected.asReadonly();

  add(...services: ServiceId[]): void {
    this.#selected.update((current) => sortServices([...current, ...services]));
  }

  toggle(service: ServiceId, chosen: boolean): void {
    if (chosen) this.add(service);
    else this.#selected.update((current) => current.filter((id) => id !== service));
  }

  clear(): void {
    this.#selected.set([]);
  }
}
