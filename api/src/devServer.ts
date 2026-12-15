/**
 * Lightweight local development HTTP server that dispatches to the exact same
 * Azure Functions handlers without requiring Azure Functions Core Tools (`func`).
 */
import * as http from 'node:http';
import type { HttpRequest, HttpResponseInit } from '@azure/functions';
import { getMeHandler, updateProfileHandler } from './functions/me';
import { submitAccessRequestHandler } from './functions/accessRequests';
import {
  createEventHandler,
  deleteEventHandler,
  listEventsHandler,
  updateEventHandler,
} from './functions/events';
import {
  listEventRegistrationsHandler,
  registerForEventHandler,
  unregisterFromEventHandler,
} from './functions/registrations';
import {
  admitMemberHandler,
  declineMemberHandler,
  listMembersHandler,
  setMemberAccessHandler,
  setMemberRoleHandler,
} from './functions/adminMembers';

type HandlerFn = (request: HttpRequest) => Promise<HttpResponseInit>;

interface RouteDef {
  method: string;
  pattern: RegExp;
  paramNames: string[];
  handler: HandlerFn;
}

const routes: RouteDef[] = [
  { method: 'GET', pattern: /^\/api\/me$/, paramNames: [], handler: getMeHandler },
  { method: 'PUT', pattern: /^\/api\/me\/profile$/, paramNames: [], handler: updateProfileHandler },
  {
    method: 'POST',
    pattern: /^\/api\/access-requests$/,
    paramNames: [],
    handler: submitAccessRequestHandler,
  },
  { method: 'GET', pattern: /^\/api\/events$/, paramNames: [], handler: listEventsHandler },
  { method: 'POST', pattern: /^\/api\/events$/, paramNames: [], handler: createEventHandler },
  {
    method: 'PUT',
    pattern: /^\/api\/events\/([^/]+)$/,
    paramNames: ['id'],
    handler: updateEventHandler,
  },
  {
    method: 'DELETE',
    pattern: /^\/api\/events\/([^/]+)$/,
    paramNames: ['id'],
    handler: deleteEventHandler,
  },
  {
    method: 'POST',
    pattern: /^\/api\/events\/([^/]+)\/register$/,
    paramNames: ['id'],
    handler: registerForEventHandler,
  },
  {
    method: 'DELETE',
    pattern: /^\/api\/events\/([^/]+)\/register$/,
    paramNames: ['id'],
    handler: unregisterFromEventHandler,
  },
  {
    method: 'GET',
    pattern: /^\/api\/events\/([^/]+)\/registrations$/,
    paramNames: ['id'],
    handler: listEventRegistrationsHandler,
  },
  {
    method: 'GET',
    pattern: /^\/api\/members$/,
    paramNames: [],
    handler: listMembersHandler,
  },
  {
    method: 'POST',
    pattern: /^\/api\/members\/admit$/,
    paramNames: [],
    handler: admitMemberHandler,
  },
  {
    method: 'POST',
    pattern: /^\/api\/members\/decline$/,
    paramNames: [],
    handler: declineMemberHandler,
  },
  {
    method: 'POST',
    pattern: /^\/api\/members\/role$/,
    paramNames: [],
    handler: setMemberRoleHandler,
  },
  {
    method: 'POST',
    pattern: /^\/api\/members\/access$/,
    paramNames: [],
    handler: setMemberAccessHandler,
  },
];

function readBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const PORT = Number(process.env.API_PORT || 7071);

const server = http.createServer(async (req, res) => {
  const method = (req.method || 'GET').toUpperCase();
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;

  for (const route of routes) {
    if (route.method !== method) continue;
    const match = pathname.match(route.pattern);
    if (!match) continue;

    const params: Record<string, string> = {};
    route.paramNames.forEach((name, idx) => {
      params[name] = decodeURIComponent(match[idx + 1]);
    });

    try {
      const rawBody = await readBody(req);
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (typeof v === 'string') headers.set(k, v);
        else if (Array.isArray(v)) headers.set(k, v.join(', '));
      }

      const fakeRequest = {
        method,
        url: url.toString(),
        headers,
        params,
        query: url.searchParams,
        json: async () => (rawBody ? JSON.parse(rawBody) : {}),
        text: async () => rawBody,
      } as unknown as HttpRequest;

      const result = await route.handler(fakeRequest);
      const status = result.status ?? 200;
      const outHeaders: Record<string, string> = {
        'Content-Type': 'application/json; charset=utf-8',
      };
      if (result.headers) {
        for (const [k, v] of Object.entries(result.headers)) {
          if (v !== undefined) outHeaders[k] = String(v);
        }
      }
      res.writeHead(status, outHeaders);
      if (result.jsonBody !== undefined) {
        res.end(JSON.stringify(result.jsonBody));
      } else if (result.body !== undefined) {
        res.end(typeof result.body === 'string' ? result.body : JSON.stringify(result.body));
      } else {
        res.end();
      }
      return;
    } catch (err) {
      console.error('[API devServer error]', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal server error' }));
      return;
    }
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: `Route not found: ${method} ${pathname}` }));
});

server.listen(PORT, () => {
  console.log(`Running Club local API server listening on http://localhost:${PORT}`);
});
