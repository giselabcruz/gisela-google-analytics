/**
 * Recibe las solicitudes de la web de audito y las guarda en esta hoja de cálculo.
 * Se pega en Extensiones > Apps Script de la hoja (ver README, "Recibir los leads").
 */

/** Correo que recibe un aviso con cada solicitud. Vacío = sin avisos. */
var NOTIFY_EMAIL = '';
var SHEET_NAME = 'Leads';
/** Tope de solicitudes por hora, para frenar envíos automáticos. */
var MAX_PER_HOUR = 40;

var SERVICES = ['rgpd', 'nis2', 'iso27001', 'firewall'];
var SIZES = ['1-9', '10-49', '50-249', '250+'];
var HEADERS = [
  'Fecha', 'Nombre', 'Correo', 'Empresa', 'Tamaño', 'Teléfono', 'Servicios', 'Mensaje',
  'Acepta privacidad', 'Versión privacidad', 'Acepta comunicaciones',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
];

function doGet() {
  return reply({ ok: true, message: 'Receptor de solicitudes activo.' });
}

function doPost(event) {
  try {
    var body = event && event.postData && event.postData.contents;
    if (!body || body.length > 10000) return reply({ ok: false, error: 'peticion-no-valida' });
    var lead = JSON.parse(body);
    if (!isValid(lead)) return reply({ ok: false, error: 'datos-no-validos' });
    return reply(save(lead));
  } catch (error) {
    console.error(error);
    return reply({ ok: false, error: 'error-interno' });
  }
}

/** La web ya valida, pero cualquiera puede llamar a esta dirección: se comprueba de nuevo. */
function isValid(lead) {
  function text(value, min, max) {
    return typeof value === 'string' && value.trim().length >= min && value.length <= max;
  }
  return Boolean(
    lead &&
      text(lead.requestId, 8, 64) &&
      text(lead.name, 2, 80) &&
      text(lead.email, 5, 120) &&
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email) &&
      text(lead.company, 2, 120) &&
      text(lead.phone, 0, 30) &&
      text(lead.message, 0, 1000) &&
      text(lead.privacyVersion, 1, 30) &&
      SIZES.indexOf(lead.companySize) >= 0 &&
      Array.isArray(lead.services) &&
      lead.services.length >= 1 &&
      lead.services.length <= SERVICES.length &&
      lead.services.every(function (id) { return SERVICES.indexOf(id) >= 0; }) &&
      lead.privacyAccepted === true &&
      typeof lead.marketingConsent === 'boolean'
  );
}

function save(lead) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var cache = CacheService.getScriptCache();
    var seen = 'lead-' + lead.requestId;
    if (cache.get(seen)) return { ok: true };

    var hour = 'hora-' + Math.floor(Date.now() / 3600000);
    var count = Number(cache.get(hour) || 0);
    if (count >= MAX_PER_HOUR) return { ok: false, error: 'limite-superado' };

    getSheet().appendRow(toRow(lead));
    cache.put(hour, String(count + 1), 3700);
    cache.put(seen, '1', 21600);
  } finally {
    lock.releaseLock();
  }
  notify();
  return { ok: true };
}

function toRow(lead) {
  var campaign = lead.campaign || {};
  var utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].map(
    function (key) { return String(campaign[key] || '').slice(0, 100); }
  );
  return [new Date()].concat(
    [
      lead.name, lead.email, lead.company, lead.companySize, lead.phone,
      lead.services.join(', '), lead.message, 'Sí', lead.privacyVersion,
      lead.marketingConsent ? 'Sí' : 'No',
    ].concat(utm).map(asText)
  );
}

/** Evita que un texto escrito por el visitante se ejecute como fórmula en la hoja. */
function asText(value) {
  var text = String(value);
  // "10-49" también se marca como texto para que la hoja no lo convierta en fecha.
  return /^[=+\-@\t\r\n]/.test(text) || /^\d+-\d+$/.test(text) ? "'" + text : text;
}

function getSheet() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/** El aviso no incluye datos personales. Si falla, la solicitud ya está guardada. */
function notify() {
  if (!NOTIFY_EMAIL) return;
  try {
    MailApp.sendEmail(
      NOTIFY_EMAIL,
      'Nueva solicitud en la web de audito',
      'Hay una nueva solicitud: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
    );
  } catch (error) {
    console.error(error);
  }
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(
    ContentService.MimeType.JSON
  );
}
