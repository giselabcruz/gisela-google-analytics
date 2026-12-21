import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Analytics } from '../analytics/analytics';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink],
  template: `
    <header>
      <a class="brand" routerLink="/">
        <picture>
          <source srcset="brand/audito-claro.png" media="(prefers-color-scheme: dark)" />
          <img src="brand/audito.png" width="980" height="200" alt="audito, inicio" />
        </picture>
      </a>
      <nav aria-label="Principal">
        <a
          class="section-link"
          routerLink="/"
          fragment="servicios"
          (click)="analytics.track('pulsar_enlace', { enlace: 'menu_servicios' })"
          >Servicios</a
        >
        <a
          class="section-link"
          routerLink="/"
          fragment="proceso"
          (click)="analytics.track('pulsar_enlace', { enlace: 'menu_proceso' })"
          >Cómo trabajamos</a
        >
        <a
          class="section-link"
          routerLink="/"
          fragment="preguntas"
          (click)="analytics.track('pulsar_enlace', { enlace: 'menu_preguntas' })"
          >Preguntas</a
        >
        <a
          class="button"
          routerLink="/"
          fragment="contacto"
          (click)="analytics.track('pulsar_cta', { origen: 'cabecera' })"
          >Pedir diagnóstico</a
        >
      </nav>
    </header>
  `,
  styles: `
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.5rem 0;
    }
    img {
      display: block;
      width: auto;
      height: 2.6rem;
    }
    nav {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }
    .section-link {
      color: var(--text);
      font-weight: 700;
      text-decoration: none;
    }
    .section-link:hover {
      color: var(--accent);
      text-decoration: underline;
    }
    @media (max-width: 760px) {
      img {
        height: 1.65rem;
      }
      .section-link {
        display: none;
      }
      .button {
        padding: 0.4rem 0.9rem;
        font-size: 0.9rem;
      }
    }
  `,
})
export class SiteHeader {
  protected readonly analytics = inject(Analytics);
}
