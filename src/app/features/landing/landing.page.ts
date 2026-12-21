import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Analytics } from '../../analytics/analytics';
import { TrackSection } from '../../analytics/track-section';
import { SERVICE_NAMES, ServiceId } from '../../domain/services';
import { LeadForm } from './components/lead-form';
import { ReadinessCheck } from './components/readiness-check';
import { AUDITS, FIREWALL, QUESTIONS, STEPS } from './content';
import { ServiceSelection } from './service-selection';

@Component({
  selector: 'app-landing-page',
  imports: [LeadForm, ReadinessCheck, RouterLink, TrackSection],
  templateUrl: './landing.page.html',
  styleUrl: './landing.page.scss',
})
export class LandingPage {
  protected readonly analytics = inject(Analytics);
  readonly #selection = inject(ServiceSelection);

  protected readonly audits = AUDITS;
  protected readonly firewall = FIREWALL;
  protected readonly steps = STEPS;
  protected readonly questions = QUESTIONS;
  protected readonly names = SERVICE_NAMES;

  protected choose(service: ServiceId): void {
    this.#selection.add(service);
    this.analytics.track('elegir_servicio', { servicio: service });
    this.analytics.track('pulsar_cta', { origen: 'servicio' });
  }

  protected onToggle(question: string, event: Event): void {
    if ((event.target as HTMLDetailsElement).open) {
      this.analytics.track('abrir_pregunta', { pregunta: question });
    }
  }
}
