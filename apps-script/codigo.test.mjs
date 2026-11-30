import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import vm from 'node:vm';
import { COMPANY_SIZES, createLead } from '../src/app/domain/lead.ts';
import { SERVICE_IDS } from '../src/app/domain/services.ts';

const code = readFileSync(new URL('./Codigo.gs', import.meta.url), 'utf8');

/** Ejecuta el script con servicios de Google simulados. */
function load({ notifyEmail = '' } = {}) {
  const rows = [];
  const mails = [];
  const cache = new Map();
  const sheet = {
    appendRow: (row) => rows.push(row),
    getLastRow: () => rows.length,
    setFrozenRows: () => {},
  };
  const context = vm.createContext({
    console: { error: () => {} },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: {
      getScriptCache: () => ({
        get: (key) => cache.get(key) ?? null,
        put: (key, value) => cache.set(key, value),
      }),
    },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: () => sheet,
        insertSheet: () => sheet,
        getUrl: () => 'https://hoja.test',
      }),
    },
    MailApp: { sendEmail: (...args) => mails.push(args) },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: (text) => ({ setMimeType: () => JSON.parse(text) }),
    },
  });
  vm.runInContext(code, context);
  context.NOTIFY_EMAIL = notifyEmail;
  const post = (data) => context.doPost({ postData: { contents: JSON.stringify(data) } });
  return { post, rows, mails, context };
}

const lead = (changes = {}, id = 'solicitud-0001') => ({
  ...createLead(
    {
      name: 'Ana Pérez',
      email: 'ana@empresa.es',
      company: 'Empresa SL',
      phone: '+34 600 000 000',
      companySize: '10-49',
      message: '=HYPERLINK("https://malo.test")',
      services: ['rgpd', 'firewall'],
      privacyAccepted: true,
      marketingConsent: false,
    },
    { requestId: id, privacyVersion: '2026-11-30', campaign: { utm_source: 'linkedin' } },
  ),
  ...changes,
});

describe('receptor de solicitudes', () => {
  it('guarda cabecera y fila a partir de lo que envía la web', () => {
    const { post, rows } = load();

    assert.deepEqual(post(lead()), { ok: true });
    assert.equal(rows.length, 2);
    assert.equal(rows[1].length, rows[0].length);
    assert.equal(rows[1][2], 'ana@empresa.es');
    assert.equal(rows[1][11], 'linkedin');
  });

  it('neutraliza textos que serían fórmulas o fechas', () => {
    const { post, rows } = load();
    post(lead());

    assert.equal(rows[1][4], "'10-49");
    assert.equal(rows[1][5], "'+34 600 000 000");
    assert.ok(rows[1][7].startsWith("'="));
  });

  it('acepta los mismos servicios y tamaños que ofrece la web', () => {
    const { context } = load();

    assert.deepEqual([...context.SERVICES], [...SERVICE_IDS]);
    assert.deepEqual([...context.SIZES], [...COMPANY_SIZES]);
  });

  it('rechaza datos no válidos o sin aceptar la privacidad', () => {
    const { post, rows } = load();
    const bad = [
      { email: 'no-es-correo' },
      { privacyAccepted: false },
      { services: [] },
      { services: ['otro'] },
      { name: 'x'.repeat(500) },
      { companySize: '' },
    ];

    for (const changes of bad) assert.equal(post(lead(changes)).ok, false);
    assert.equal(rows.length, 0);
  });

  it('no duplica un reintento', () => {
    const { post, rows } = load();
    post(lead());

    assert.deepEqual(post(lead()), { ok: true });
    assert.equal(rows.length, 2);
  });

  it('frena los envíos masivos', () => {
    const { post } = load();
    const results = Array.from({ length: 41 }, (_, i) => post(lead({}, `solicitud-${i + 100}`)));

    assert.equal(results[39].ok, true);
    assert.equal(results[40].error, 'limite-superado');
  });

  it('avisa por correo sin incluir datos personales', () => {
    const { post, mails } = load({ notifyEmail: 'equipo@empresa.es' });
    post(lead());

    assert.equal(mails.length, 1);
    assert.ok(!mails[0].join(' ').includes('Ana'));
  });
});
