import { Lead } from '../domain/lead';
import { createLeadGateway } from './lead.providers';
import { WebAppLeadGateway } from './web-app-lead.gateway';

const lead = { requestId: 'abc', email: 'ana@empresa.es' } as Lead;

function gateway(body: unknown, status = 200) {
  const request = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  return { request, sut: new WebAppLeadGateway('https://ejemplo.test/exec', request) };
}

describe('envío de solicitudes', () => {
  it('sin dirección configurada funciona en modo de prueba', () => {
    expect(createLeadGateway('').demo).toBe(true);
    expect(createLeadGateway('https://ejemplo.test/exec').demo).toBe(false);
  });

  it('envía la solicitud como texto con formato JSON', async () => {
    const { request, sut } = gateway({ ok: true });
    await sut.send(lead);

    expect(request).toHaveBeenCalledWith(
      'https://ejemplo.test/exec',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(lead),
      }),
    );
  });

  it('falla si el servidor no confirma que la ha guardado', async () => {
    await expect(gateway({ ok: false, error: 'limite' }).sut.send(lead)).rejects.toThrow('limite');
    await expect(gateway({}, 500).sut.send(lead)).rejects.toThrow('500');
  });
});
