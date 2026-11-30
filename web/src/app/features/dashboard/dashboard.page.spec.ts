import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { DashboardResponse } from '@shared/contract';
import { of, throwError } from 'rxjs';
import { DashboardGateway } from '../../data/dashboard.gateway';
import { DashboardPage } from './dashboard.page';
import { TODAY } from './dashboard.store';

registerLocaleData(localeEs);

const response: DashboardResponse = {
  range: { from: '2026-10-29', to: '2026-11-27' },
  currency: 'EUR',
  platforms: [
    {
      platform: 'google',
      source: 'demo',
      ok: true,
      campaigns: [
        {
          id: '1',
          platform: 'google',
          name: 'Campaña de prueba',
          status: 'active',
          daily: [{ date: '2026-11-01', spend: 50, impressions: 1000, clicks: 20, conversions: 2 }],
        },
      ],
    },
    { platform: 'meta', source: 'live', ok: false, error: 'Credenciales rechazadas.' },
  ],
};

async function render(getDashboard: DashboardGateway['getDashboard']) {
  TestBed.configureTestingModule({
    providers: [
      { provide: DashboardGateway, useValue: { getDashboard } },
      { provide: TODAY, useValue: () => new Date(2026, 10, 28) },
      { provide: LOCALE_ID, useValue: 'es-ES' },
    ],
  });
  const fixture = TestBed.createComponent(DashboardPage);
  await fixture.whenStable();
  return { fixture, element: fixture.nativeElement as HTMLElement };
}

describe('DashboardPage', () => {
  it('pide los últimos 30 días y muestra datos junto al aviso de la plataforma caída', async () => {
    const gateway = vi.fn(() => of(response));
    const { element } = await render(gateway);

    expect(gateway).toHaveBeenCalledWith({ from: '2026-10-29', to: '2026-11-27' });
    expect(element.textContent).toContain('Campaña de prueba');
    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'Credenciales rechazadas.',
    );
  });

  it('vuelve a pedir datos al cambiar el periodo', async () => {
    const gateway = vi.fn(() => of(response));
    const { fixture, element } = await render(gateway);

    const week = [...element.querySelectorAll('button')].find(
      (button) => button.textContent?.trim() === '7 días',
    );
    week!.click();
    await fixture.whenStable();

    expect(gateway).toHaveBeenLastCalledWith({ from: '2026-11-21', to: '2026-11-27' });
  });

  it('muestra el logotipo de la empresa', async () => {
    const { element } = await render(() => of(response));

    expect(element.querySelector('img')?.getAttribute('alt')).toBe('audito');
  });

  it('informa si el servidor no responde', async () => {
    const { element } = await render(() => throwError(() => new Error('sin conexión')));

    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'No se pudieron cargar los datos',
    );
  });
});
