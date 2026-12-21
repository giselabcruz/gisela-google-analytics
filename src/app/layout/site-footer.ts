import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Analytics } from '../analytics/analytics';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink],
  template: `
    <footer>
      <p>audito. Auditoría de protección de datos y ciberseguridad para empresas.</p>
      <nav aria-label="Información legal">
        <a
          routerLink="/aviso-legal"
          (click)="analytics.track('pulsar_enlace', { enlace: 'aviso_legal' })"
          >Aviso legal</a
        >
        <a
          routerLink="/privacidad"
          (click)="analytics.track('pulsar_enlace', { enlace: 'privacidad' })"
          >Privacidad y cookies</a
        >
        @if (analytics.enabled) {
          <button type="button" (click)="analytics.openPreferences()">
            Preferencias de cookies
          </button>
        }
      </nav>
    </footer>
  `,
  styles: `
    footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem 2rem;
      margin-top: 4rem;
      padding-top: 1.5rem;
      border-top: 1.5px solid var(--border);
      color: var(--text-muted);
    }
    p {
      margin: 0;
    }
    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 1.25rem;
    }
    a,
    button {
      padding: 0;
      border: 0;
      background: none;
      color: var(--accent);
      text-decoration: underline;
      cursor: pointer;
    }
  `,
})
export class SiteFooter {
  protected readonly analytics = inject(Analytics);
}
