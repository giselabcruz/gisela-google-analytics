import type { Campaign } from './campaign';
import type { ServiceId } from './services';

export const COMPANY_SIZES = ['1-9', '10-49', '50-249', '250+'] as const;

export type CompanySize = (typeof COMPANY_SIZES)[number];

/** Longitudes máximas. El script que recibe los datos aplica las mismas. */
export const LEAD_LIMITS = { name: 80, email: 120, company: 120, phone: 30, message: 1000 };

export interface LeadDraft {
  name: string;
  email: string;
  company: string;
  phone: string;
  companySize: CompanySize | '';
  message: string;
  services: ServiceId[];
  privacyAccepted: boolean;
  marketingConsent: boolean;
}

export interface Lead extends LeadDraft {
  /** Identifica el envío para no guardarlo dos veces si se reintenta. */
  requestId: string;
  privacyAccepted: true;
  privacyVersion: string;
  campaign: Campaign;
}

const EMAIL = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:".]{2,}$/;
const PHONE = /^\+?[\d\s().-]+$/;

export function isEmail(value: string): boolean {
  return EMAIL.test(value.trim());
}

/** El teléfono es opcional; si se escribe, debe tener entre 9 y 15 cifras. */
export function isPhone(value: string): boolean {
  const text = value.trim();
  if (!text) return true;
  const digits = text.replace(/\D/g, '').length;
  return PHONE.test(text) && digits >= 9 && digits <= 15;
}

export function createLead(
  draft: LeadDraft,
  extra: { requestId: string; privacyVersion: string; campaign: Campaign },
): Lead {
  if (!draft.privacyAccepted) throw new Error('Falta aceptar la política de privacidad.');
  return {
    ...extra,
    name: draft.name.trim(),
    email: draft.email.trim().toLowerCase(),
    company: draft.company.trim(),
    phone: draft.phone.trim(),
    companySize: draft.companySize,
    message: draft.message.trim(),
    services: [...draft.services],
    privacyAccepted: true,
    marketingConsent: draft.marketingConsent,
  };
}
