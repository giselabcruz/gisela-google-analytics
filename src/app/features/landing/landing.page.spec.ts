import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LeadGateway } from '../../data/lead.gateway';
import { Lead } from '../../domain/lead';
import { LandingPage } from './landing.page';

describe('Página principal', () => {
  let fixture: ComponentFixture<LandingPage>;
  let element: HTMLElement;
  let sent: Lead[];
  let fail: boolean;

  beforeEach(async () => {
    sent = [];
    fail = false;
    const gateway: LeadGateway = {
      demo: false,
      send: async (lead) => {
        sent.push(lead);
        if (fail) throw new Error('sin conexión');
      },
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LeadGateway, useValue: gateway }],
    });
    fixture = TestBed.createComponent(LandingPage);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  const field = (id: string) => element.querySelector<HTMLInputElement>(`#${id}`)!;
  const box = (name: string) =>
    element.querySelector<HTMLInputElement>(`[formcontrolname="${name}"]`)!;
  const chips = () => [...element.querySelectorAll<HTMLInputElement>('.chip input')];

  function write(id: string, value: string) {
    const input = field(id);
    input.value = value;
    input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input'));
  }

  function fill() {
    write('name', 'Ana Pérez');
    write('email', 'ana@empresa.es');
    write('company', 'Empresa SL');
    write('companySize', '10-49');
    chips()[1].click();
    box('privacyAccepted').click();
  }

  async function submit() {
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  it('presenta los cuatro servicios', () => {
    const titles = [...element.querySelectorAll('#servicios h3')].map((h) => h.textContent?.trim());

    expect(titles).toEqual([
      'Auditoría RGPD',
      'Preparación NIS2',
      'Auditoría ISO 27001',
      'Firewall audito',
    ]);
  });

  it('no envía el formulario vacío y señala los errores', async () => {
    await submit();

    expect(sent).toHaveLength(0);
    expect(element.querySelectorAll('form .error')).toHaveLength(6);
  });

  it('envía la solicitud completa y confirma', async () => {
    fill();
    await submit();

    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      email: 'ana@empresa.es',
      services: ['nis2'],
      privacyAccepted: true,
      marketingConsent: false,
    });
    expect(sent[0]).not.toHaveProperty('control');
    expect(element.querySelector('.confirmation')?.textContent).toContain('Solicitud enviada');
  });

  it('si falla conserva los datos y reintenta con el mismo identificador', async () => {
    fail = true;
    fill();
    await submit();

    expect(element.querySelector('[role="alert"]')).not.toBeNull();
    expect(field('name').value).toBe('Ana Pérez');

    fail = false;
    await submit();
    expect(sent[1].requestId).toBe(sent[0].requestId);
  });

  it('descarta en silencio lo que rellena el campo trampa', async () => {
    fill();
    write('control', 'soy un robot');
    await submit();

    expect(sent).toHaveLength(0);
  });

  it('el autochequeo marca en el formulario lo que queda pendiente', async () => {
    const checks = element.querySelectorAll<HTMLInputElement>('app-readiness-check input');
    checks[0].click();
    checks[1].click();
    element.querySelector<HTMLAnchorElement>('app-readiness-check a')!.click();
    await fixture.whenStable();

    expect(chips().map((chip) => chip.checked)).toEqual([false, true, true, true]);
  });
});
