/**
 * Datos que cambian de una instalación a otra. Es lo único que hay que rellenar.
 * Todo lo que escribas aquí es público: nunca pongas contraseñas ni claves.
 */
export const SITE = {
  /**
   * Dirección que recibe las solicitudes (termina en `/exec`). Ver README, "Recibir los leads".
   * Vacía = modo de prueba: el formulario funciona, pero no envía ni guarda nada.
   */
  leadEndpoint: 'https://script.google.com/macros/s/AKfycbzJcwmjhjAOykVpsaA_kNc2bMtWhddcosP6Tw_qpHEAbG8R-kXoaUPfWw7f9DJkWiim/exec',

  /** Datos legales. Lo que siga entre corchetes aparece resaltado como pendiente. */
  company: {
    legalName: '[Razón social de la empresa]',
    taxId: '[NIF]',
    address: '[Domicilio social]',
    email: '[Correo de contacto]',
    registry: '[Datos de inscripción en el Registro Mercantil]',
    retention: '[Plazo de conservación de los datos]',
  },

  /** Cambia esta fecha cuando cambies la política de privacidad: se guarda con cada solicitud. */
  privacyVersion: '2026-11-30',
};

export type Company = typeof SITE.company;
