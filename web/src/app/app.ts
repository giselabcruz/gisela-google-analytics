import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Analytics } from './analytics/analytics';
import { ConsentBanner } from './analytics/consent-banner';

@Component({
  selector: 'app-root',
  imports: [ConsentBanner, RouterOutlet],
  template: `
    <main><router-outlet /></main>
    @if (analytics.enabled) {
      <footer>
        <button type="button" (click)="analytics.openPreferences()">Preferencias de cookies</button>
      </footer>
    }
    <app-consent-banner />
  `,
  styles: `
    :host {
      display: block;
      max-width: 1100px;
      margin: 0 auto;
      padding: 1.5rem 1rem 3rem;
    }
    main {
      display: block;
    }
    footer {
      margin-top: 1.5rem;
      text-align: center;
    }
    footer button {
      border: 0;
      background: none;
      color: var(--accent);
      text-decoration: underline;
      cursor: pointer;
    }
  `,
})
export class App {
  protected readonly analytics = inject(Analytics);
}
