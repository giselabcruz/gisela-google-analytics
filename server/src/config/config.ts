export interface GoogleAdsCredentials {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  customerId: string;
  loginCustomerId: string | undefined;
}

export interface MetaAdsCredentials {
  accessToken: string;
  adAccountId: string;
  conversionAction: string;
}

export interface LinkedInAdsCredentials {
  accessToken: string;
  adAccountId: string;
}

export interface Config {
  host: string;
  port: number;
  currency: string;
  google: GoogleAdsCredentials | undefined;
  meta: MetaAdsCredentials | undefined;
  linkedin: LinkedInAdsCredentials | undefined;
}

type Env = Record<string, string | undefined>;

/** Falla al arrancar, con un mensaje claro, ante una configuración incompleta o mal formada. */
export function loadConfig(env: Env): Config {
  const optional = (name: string) => env[name]?.trim() || undefined;

  const google = credentialGroup(env, 'Google Ads', [
    'GOOGLE_ADS_CLIENT_ID',
    'GOOGLE_ADS_CLIENT_SECRET',
    'GOOGLE_ADS_REFRESH_TOKEN',
    'GOOGLE_ADS_CUSTOMER_ID',
  ]);
  const meta = credentialGroup(env, 'Meta Ads', ['META_ACCESS_TOKEN', 'META_AD_ACCOUNT_ID']);
  const linkedin = credentialGroup(env, 'LinkedIn Ads', [
    'LINKEDIN_ACCESS_TOKEN',
    'LINKEDIN_AD_ACCOUNT_ID',
  ]);
  const loginCustomerId = optional('GOOGLE_ADS_LOGIN_CUSTOMER_ID');

  const port = Number(optional('PORT') ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT debe ser un número entre 1 y 65535.');
  }

  return {
    // Solo local por defecto: el servidor no tiene autenticación de usuarios.
    host: optional('HOST') ?? '127.0.0.1',
    port,
    currency: optional('REPORT_CURRENCY') ?? 'EUR',
    google: google && {
      clientId: google[0]!,
      clientSecret: google[1]!,
      refreshToken: google[2]!,
      customerId: digits('GOOGLE_ADS_CUSTOMER_ID', google[3]!),
      loginCustomerId: loginCustomerId && digits('GOOGLE_ADS_LOGIN_CUSTOMER_ID', loginCustomerId),
    },
    meta: meta && {
      accessToken: meta[0]!,
      adAccountId: digits('META_AD_ACCOUNT_ID', meta[1]!.replace(/^act_/, '')),
      conversionAction: optional('META_CONVERSION_ACTION') ?? 'lead',
    },
    linkedin: linkedin && {
      accessToken: linkedin[0]!,
      adAccountId: digits('LINKEDIN_AD_ACCOUNT_ID', linkedin[1]!),
    },
  };
}

/** Todas las variables de una plataforma, o ninguna (modo demostración). */
function credentialGroup(env: Env, platform: string, names: string[]): string[] | undefined {
  const values = names.map((name) => env[name]?.trim() ?? '');
  if (values.every((value) => !value)) return undefined;
  const missing = names.filter((_, index) => !values[index]);
  if (missing.length) {
    throw new Error(`Configuración incompleta de ${platform}. Faltan: ${missing.join(', ')}.`);
  }
  return values;
}

/** Los identificadores de cuenta se insertan en URLs: solo se admiten dígitos (y guiones de formato). */
function digits(name: string, value: string): string {
  const clean = value.replaceAll('-', '');
  if (!/^\d+$/.test(clean)) {
    throw new Error(`${name} debe contener solo números.`);
  }
  return clean;
}
