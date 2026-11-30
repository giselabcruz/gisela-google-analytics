import { TestBed } from '@angular/core/testing';
import { Analytics, GA_MEASUREMENT_ID } from './analytics';
import { ConsentBanner } from './consent-banner';
import { readConsent, saveConsent } from './consent.storage';

type TestWindow = Window & { dataLayer?: ArrayLike<unknown>[]; [key: string]: unknown };

const view = window as unknown as TestWindow;
const scripts = () => document.querySelectorAll('script[src*="googletagmanager"]');
const events = () =>
  (view.dataLayer ?? []).map((args) => Array.from(args)).filter((args) => args[0] === 'event');

function setUp(id = 'G-TEST123') {
  TestBed.configureTestingModule({ providers: [{ provide: GA_MEASUREMENT_ID, useValue: id }] });
  return TestBed.inject(Analytics);
}

describe('Analytics', () => {
  beforeEach(() => {
    localStorage.clear();
    delete view.dataLayer;
    scripts().forEach((script) => script.remove());
  });

  it('no carga nada de Google antes de que se acepte', () => {
    const analytics = setUp();
    analytics.track('iniciar_formulario', {});

    expect(analytics.showBanner()).toBe(true);
    expect(scripts()).toHaveLength(0);
    expect(view.dataLayer).toBeUndefined();
  });

  it('al aceptar carga la etiqueta una vez y envía eventos', () => {
    const analytics = setUp();
    analytics.accept();
    analytics.accept();
    analytics.track('elegir_servicio', { servicio: 'rgpd' });

    expect(scripts()).toHaveLength(1);
    expect(events()).toEqual([['event', 'elegir_servicio', { servicio: 'rgpd' }]]);
    expect(readConsent()).toBe('granted');
  });

  it('al retirar el consentimiento deja de enviar y borra las cookies', () => {
    const analytics = setUp();
    analytics.accept();
    document.cookie = '_ga=prueba;path=/';
    analytics.reject();
    analytics.track('iniciar_formulario', {});

    expect(events()).toHaveLength(0);
    expect(view['ga-disable-G-TEST123']).toBe(true);
    expect(document.cookie).not.toContain('_ga=');
  });

  it('sin ID válido no muestra aviso ni mide', () => {
    const analytics = setUp('');
    analytics.accept();

    expect(analytics.showBanner()).toBe(false);
    expect(scripts()).toHaveLength(0);
  });

  it('vuelve a preguntar cuando la decisión caduca', () => {
    saveConsent('granted', 0);

    expect(readConsent()).toBeNull();
  });

  it('el aviso ofrece rechazar y aceptar, y desaparece al decidir', async () => {
    const analytics = setUp();
    const fixture = TestBed.createComponent(ConsentBanner);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const buttons = [...element.querySelectorAll('button')];

    expect(buttons.map((b) => b.textContent?.trim())).toEqual(['Rechazar', 'Aceptar']);
    buttons[0].click();
    await fixture.whenStable();
    expect(analytics.showBanner()).toBe(false);
    expect(element.querySelector('section')).toBeNull();
  });
});
