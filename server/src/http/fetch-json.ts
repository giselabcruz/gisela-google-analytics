export type FetchFn = typeof fetch;

/** Error de una API externa. El mensaje es apto para mostrarse: no incluye URL, cabeceras ni cuerpo. */
export class UpstreamError extends Error {
  readonly status: number | undefined;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'UpstreamError';
    this.status = status;
  }
}

const TIMEOUT_MS = 15_000;

export async function fetchJson<T>(
  fetchFn: FetchFn,
  url: string | URL,
  init: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetchFn(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new UpstreamError('No se pudo conectar con la API de la plataforma.');
  }
  if (!response.ok) {
    throw new UpstreamError(describeStatus(response.status), response.status);
  }
  try {
    return (await response.json()) as T;
  } catch {
    throw new UpstreamError('La API devolvió una respuesta no válida.', response.status);
  }
}

function describeStatus(status: number): string {
  if (status === 401 || status === 403) {
    return `Credenciales rechazadas o sin permisos (HTTP ${status}).`;
  }
  if (status === 429) {
    return 'Límite de peticiones alcanzado (HTTP 429).';
  }
  return `La API de la plataforma respondió con error (HTTP ${status}).`;
}
