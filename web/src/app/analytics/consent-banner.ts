import { Component, inject } from '@angular/core';
import { Analytics } from './analytics';

/** Aviso de cookies: aceptar y rechazar tienen el mismo tamaño y visibilidad. */
@Component({
  selector: 'app-consent-banner',
  template: `
    @if (analytics.showBanner()) {
      <section class="card" aria-label="Aviso de cookies">
        <p>
          Queremos usar cookies de Google Analytics para medir cómo se usa esta página. Solo se
          activan si las aceptas y puedes cambiar de opinión cuando quieras.
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">
            Privacidad de Google
          </a>
        </p>
        <div class="button-group">
          <button type="button" class="control" (click)="analytics.reject()">Rechazar</button>
          <button type="button" class="control" (click)="analytics.accept()">Aceptar</button>
        </div>
      </section>
    }
  `,
  styles: `
    :host {
      position: sticky;
      bottom: 1rem;
      z-index: 10;
      display: block;
    }
    section {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-top: 1.5rem;
      border: 1.5px solid var(--accent);
    }
    p {
      flex: 1 1 320px;
      margin: 0;
    }
    a {
      color: var(--accent);
    }
    button {
      min-width: 8rem;
    }
  `,
})
export class ConsentBanner {
  protected readonly analytics = inject(Analytics);
}
