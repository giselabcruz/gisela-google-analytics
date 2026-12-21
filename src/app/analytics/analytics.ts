import { computed, DOCUMENT, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { MEASUREMENT_ID } from './analytics.config';
import { Consent, readConsent, saveConsent } from './consent.storage';

export const GA_MEASUREMENT_ID = new InjectionToken<string>('GA_MEASUREMENT_ID', {
  providedIn: 'root',
  factory: () => MEASUREMENT_ID,
});

/** Eventos propios y sus datos. Nunca incluir datos personales ni texto escrito por el visitante. */
export interface AnalyticsEvents {
  pulsar_cta: { origen: 'cabecera' | 'portada' | 'autochequeo' | 'servicio' };
  elegir_servicio: { servicio: string };
  abrir_pregunta: { pregunta: string };
  pulsar_enlace: {
    enlace:
      | 'menu_servicios'
      | 'menu_proceso'
      | 'menu_preguntas'
      | 'ver_servicios'
      | 'aviso_legal'
      | 'privacidad';
  };
  ver_seccion: { seccion: string };
  /** Solo que se ha usado: las respuestas no se envían. */
  usar_autochequeo: Record<string, never>;
  iniciar_formulario: Record<string, never>;
  /** Solo el nombre del campo, nunca su contenido. */
  completar_campo: { campo: string };
  error_formulario: { campos: number };
  generate_lead: { servicios: string; modo: 'prueba' | 'real' };
  fallo_envio: Record<string, never>;
}

type GtagWindow = Window &
  Record<`ga-disable-${string}`, boolean> & {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  };

/**
 * Google Analytics 4 con consentimiento previo: hasta que el visitante acepta
 * no se descarga nada de Google ni se crean cookies.
 */
@Injectable({ providedIn: 'root' })
export class Analytics {
  readonly #document = inject(DOCUMENT);
  readonly #id = inject(GA_MEASUREMENT_ID).trim();
  readonly #consent = signal<Consent | null>(readConsent());
  readonly #editing = signal(false);
  #loaded = false;

  readonly enabled = /^G-[A-Z0-9]+$/.test(this.#id);
  readonly showBanner = computed(
    () => this.enabled && (this.#consent() === null || this.#editing()),
  );

  /** Hay consentimiento: los eventos se envían. */
  readonly active = computed(() => this.enabled && this.#consent() === 'granted');

  constructor() {
    if (this.enabled && this.#consent() === 'granted') this.#start();
  }

  accept(): void {
    this.#decide('granted');
    this.#start();
  }

  reject(): void {
    this.#decide('denied');
    this.#stop();
  }

  openPreferences(): void {
    this.#editing.set(true);
  }

  track<E extends keyof AnalyticsEvents>(event: E, params: AnalyticsEvents[E]): void {
    if (this.#loaded && this.#consent() === 'granted') {
      this.#window.gtag?.('event', event, params);
    }
  }

  get #window(): GtagWindow {
    return this.#document.defaultView as unknown as GtagWindow;
  }

  #decide(consent: Consent): void {
    saveConsent(consent);
    this.#consent.set(consent);
    this.#editing.set(false);
  }

  #start(): void {
    if (!this.enabled) return;
    const view = this.#window;
    view[`ga-disable-${this.#id}`] = false;
    if (this.#loaded) return;
    this.#loaded = true;

    const queue = (view.dataLayer ??= []);
    view.gtag = function () {
      // gtag.js exige el objeto `arguments`; con un array ignora la orden.
      // eslint-disable-next-line prefer-rest-params
      queue.push(arguments);
    };
    // Solo medición: nada de publicidad ni personalización.
    view.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    view.gtag('js', new Date());
    view.gtag('config', this.#id);

    const script = this.#document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${this.#id}`;
    this.#document.head.appendChild(script);
  }

  /** Retirada del consentimiento: se detiene el envío y se borran las cookies. */
  #stop(): void {
    if (!this.enabled) return;
    this.#window[`ga-disable-${this.#id}`] = true;

    const parts = this.#document.location.hostname.split('.');
    const domains = ['', ...parts.map((_, i) => `;domain=.${parts.slice(i).join('.')}`)];
    for (const cookie of this.#document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim();
      if (!name.startsWith('_ga')) continue;
      for (const domain of domains) {
        this.#document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/${domain}`;
      }
    }
  }
}
