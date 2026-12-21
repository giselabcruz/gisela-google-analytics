import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Analytics } from '../../../analytics/analytics';
import { CHECK_ITEMS, pendingItems, suggestedServices } from '../../../domain/readiness-check';
import { ServiceSelection } from '../service-selection';

/** Las respuestas viven solo en este componente: no se guardan ni se envían. */
@Component({
  selector: 'app-readiness-check',
  imports: [RouterLink],
  template: `
    <fieldset>
      <legend>Marca lo que tu empresa ya hace</legend>
      @for (item of items; track item.id) {
        <label>
          <input type="checkbox" (change)="mark(item.id, $event)" />
          <span>{{ item.text }}</span>
        </label>
      }
    </fieldset>
    <p class="result" role="status">
      @if (pending() === 0) {
        Todo marcado. Una auditoría confirma que además funciona.
      } @else if (pending() === 1) {
        Te queda 1 punto por revisar.
      } @else {
        Te quedan {{ pending() }} puntos por revisar.
      }
    </p>
    <a class="button button-light" routerLink="/" fragment="contacto" (click)="review()">
      {{ pending() ? 'Revisarlo con audito' : 'Pedir diagnóstico' }}
    </a>
    <p class="note">Orientativo: no sustituye a una auditoría. No guardamos tus respuestas.</p>
  `,
  styles: `
    :host {
      display: block;
      background: var(--feature);
      color: var(--on-feature);
      border-radius: 64px 28px 72px 36px;
      box-shadow: var(--shadow);
      padding: 2.25rem 2rem 1.75rem;
    }
    fieldset {
      margin: 0;
      padding: 0;
      border: 0;
    }
    legend {
      margin-bottom: 0.75rem;
      padding: 0;
      font: 600 1.35rem/1.3 var(--font-display);
    }
    label {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 0.6rem 0;
      border-bottom: 1px solid rgb(255 255 255 / 16%);
      cursor: pointer;
    }
    input {
      flex: none;
      width: 1.2rem;
      height: 1.2rem;
      margin: 0.15rem 0 0;
      accent-color: var(--brand-blue);
    }
    input:focus-visible,
    a:focus-visible {
      outline-color: #fff;
    }
    .result {
      margin: 1.25rem 0 0.75rem;
      font-weight: 700;
      font-size: 1.1rem;
    }
    .note {
      margin: 1rem 0 0;
      color: var(--on-feature-muted);
      font-size: 0.85rem;
    }
  `,
})
export class ReadinessCheck {
  readonly #analytics = inject(Analytics);
  readonly #selection = inject(ServiceSelection);
  #used = false;
  readonly #done = signal<ReadonlySet<string>>(new Set());

  protected readonly items = CHECK_ITEMS;
  protected readonly pending = computed(() => pendingItems(this.#done()).length);

  protected mark(id: string, event: Event): void {
    if (!this.#used && this.#analytics.active()) {
      this.#used = true;
      this.#analytics.track('usar_autochequeo', {});
    }
    const checked = (event.target as HTMLInputElement).checked;
    this.#done.update((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  protected review(): void {
    this.#selection.add(...suggestedServices(this.#done()));
    this.#analytics.track('pulsar_cta', { origen: 'autochequeo' });
  }
}
