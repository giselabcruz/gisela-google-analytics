import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Analytics } from '../../analytics/analytics';
import { LeadGateway } from '../../data/lead.gateway';
import { LandingPage } from './landing.page';

describe('Medición de la página principal', () => {
  const active = signal(true);
  let events: [string, object][];
  let element: HTMLElement;
  let settle: () => Promise<unknown>;
  let show: (id: string) => void;

  beforeEach(async () => {
    active.set(true);
    events = [];
    const observed = new Map<Element, IntersectionObserverCallback>();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(private readonly callback: IntersectionObserverCallback) {}
        observe(target: Element) {
          observed.set(target, this.callback);
        }
        disconnect() {
          return;
        }
      },
    );
    const track = (name: string, params: object) => {
      if (active()) events.push([name, params]);
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: LeadGateway, useValue: { demo: true, send: async () => undefined } },
        { provide: Analytics, useValue: { active, track } },
      ],
    });
    const fixture = TestBed.createComponent(LandingPage);
    element = fixture.nativeElement;
    settle = () => fixture.whenStable();
    show = (id) =>
      observed.get(element.querySelector(`#${id}`)!)!(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    await settle();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('mide cada sección vista, también si se acepta después de verla', async () => {
    active.set(false);
    show('servicios');
    await settle();
    expect(events).toEqual([]);

    active.set(true);
    await settle();
    expect(events).toEqual([['ver_seccion', { seccion: 'servicios' }]]);
  });

  it('mide el uso del autochequeo una vez y sin respuestas', () => {
    const checks = element.querySelectorAll<HTMLInputElement>('app-readiness-check input');
    checks[0].click();
    checks[1].click();

    expect(events).toEqual([['usar_autochequeo', {}]]);
  });

  it('mide el campo completado sin enviar lo escrito', () => {
    const input = element.querySelector<HTMLInputElement>('#email')!;
    const leave = () => input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    input.value = 'incompleto';
    input.dispatchEvent(new Event('input'));
    leave();
    expect(events).toEqual([]);

    input.value = 'ana@empresa.es';
    input.dispatchEvent(new Event('input'));
    leave();
    leave();
    expect(events).toEqual([['completar_campo', { campo: 'email' }]]);
  });

  it('mide el enlace a los servicios', () => {
    element.querySelector<HTMLAnchorElement>('a.text-link')!.click();

    expect(events).toEqual([['pulsar_enlace', { enlace: 'ver_servicios' }]]);
  });
});
