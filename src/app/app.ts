import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConsentBanner } from './analytics/consent-banner';
import { CampaignSource } from './data/campaign-source';
import { SiteFooter } from './layout/site-footer';
import { SiteHeader } from './layout/site-header';

@Component({
  selector: 'app-root',
  imports: [ConsentBanner, RouterOutlet, SiteFooter, SiteHeader],
  template: `
    <app-site-header />
    <main><router-outlet /></main>
    <app-site-footer />
    <app-consent-banner />
  `,
  styles: `
    :host {
      display: block;
      max-width: 1120px;
      margin: 0 auto;
      padding: 1rem 1rem 2rem;
    }
    main {
      display: block;
    }
  `,
})
export class App {
  constructor() {
    // Se lee al arrancar, antes de que la navegación cambie la dirección.
    inject(CampaignSource);
  }
}
