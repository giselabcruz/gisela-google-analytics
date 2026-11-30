import { readCampaign } from './campaign';
import { createLead, isEmail, isPhone, LeadDraft } from './lead';

const draft: LeadDraft = {
  name: '  Ana Pérez ',
  email: ' Ana@Empresa.ES ',
  company: 'Empresa SL',
  phone: '',
  companySize: '10-49',
  message: '',
  services: ['rgpd'],
  privacyAccepted: true,
  marketingConsent: false,
};
const extra = { requestId: 'abc', privacyVersion: '1', campaign: {} };

describe('lead', () => {
  it('limpia espacios y pasa el correo a minúsculas', () => {
    const lead = createLead(draft, extra);

    expect(lead.name).toBe('Ana Pérez');
    expect(lead.email).toBe('ana@empresa.es');
  });

  it('no crea una solicitud sin aceptar la privacidad', () => {
    expect(() => createLead({ ...draft, privacyAccepted: false }, extra)).toThrow();
  });

  it('valida el correo', () => {
    expect(isEmail('ana@empresa.es')).toBe(true);
    expect(isEmail('ana@empresa')).toBe(false);
    expect(isEmail('ana empresa.es')).toBe(false);
  });

  it('acepta el teléfono vacío o con 9 a 15 cifras', () => {
    expect(isPhone('')).toBe(true);
    expect(isPhone('+34 600 000 000')).toBe(true);
    expect(isPhone('1234')).toBe(false);
    expect(isPhone('llámame')).toBe(false);
  });
});

describe('campaign', () => {
  it('lee solo los parámetros UTM y recorta los valores largos', () => {
    const campaign = readCampaign(`?utm_source=linkedin&email=a@b.es&utm_term=${'x'.repeat(300)}`);

    expect(Object.keys(campaign)).toEqual(['utm_source', 'utm_term']);
    expect(campaign.utm_term).toHaveLength(100);
  });
});
