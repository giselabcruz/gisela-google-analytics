import { Component, input } from '@angular/core';

@Component({
  selector: 'app-kpi-card',
  host: { class: 'card' },
  template: `
    <h2>{{ label() }}</h2>
    <p class="value">{{ value() }}</p>
    <p class="detail">{{ detail() }}</p>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    h2,
    .detail {
      margin: 0;
      color: var(--text-muted);
      font-family: var(--font-body);
      font-size: 0.9rem;
      font-weight: 600;
      line-height: 1.4;
    }
    .value {
      margin: 0.35rem 0;
      font-family: var(--font-display);
      font-size: 1.8rem;
      font-weight: 600;
      line-height: 1.15;
    }
    :host:first-child .value {
      font-size: clamp(2rem, 4vw, 2.6rem);
    }
  `,
})
export class KpiCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly detail = input('');
}
