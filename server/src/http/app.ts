import { createServer, type Server, type ServerResponse } from 'node:http';
import type { ApiErrorBody } from '../../../shared/contract.ts';
import type { DashboardService } from '../services/dashboard.service.ts';
import { parseDateRange, ValidationError } from '../services/date-range.ts';

export function createApp(dashboard: DashboardService): Server {
  return createServer(async (request, response) => {
    try {
      // La base es ficticia: solo interesan la ruta y los parámetros.
      const url = new URL(request.url ?? '/', 'http://localhost');
      if (request.method !== 'GET') {
        return send(response, 405, { error: 'Método no permitido.' });
      }
      if (url.pathname === '/api/health') {
        return send(response, 200, { status: 'ok' });
      }
      if (url.pathname === '/api/dashboard') {
        const range = parseDateRange(url.searchParams.get('from'), url.searchParams.get('to'));
        return send(response, 200, await dashboard.getDashboard(range));
      }
      return send(response, 404, { error: 'Ruta no encontrada.' });
    } catch (error) {
      if (error instanceof ValidationError) {
        return send(response, 400, { error: error.message } satisfies ApiErrorBody);
      }
      console.error(error);
      return send(response, 500, { error: 'Error interno.' } satisfies ApiErrorBody);
    }
  });
}

function send(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(body));
}
