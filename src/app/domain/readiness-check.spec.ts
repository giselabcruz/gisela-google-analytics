import { CHECK_ITEMS, pendingItems, suggestedServices } from './readiness-check';

describe('autochequeo', () => {
  it('sin nada marcado sugiere todos los servicios, sin repetir', () => {
    expect(suggestedServices(new Set())).toEqual(['rgpd', 'nis2', 'iso27001', 'firewall']);
  });

  it('deja de sugerir un servicio cuando sus puntos están marcados', () => {
    expect(suggestedServices(new Set(['registro', 'brechas']))).not.toContain('rgpd');
    expect(suggestedServices(new Set(['registro']))).toContain('rgpd');
  });

  it('con todo marcado no queda nada pendiente', () => {
    expect(pendingItems(new Set(CHECK_ITEMS.map((item) => item.id)))).toEqual([]);
  });
});
