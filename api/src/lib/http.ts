import type { HttpRequest, HttpResponseInit } from '@azure/functions';

export function jsonResponse(body: unknown, status = 200): HttpResponseInit {
  return {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
    jsonBody: body,
  };
}

export function errorResponse(message: string, status = 400): HttpResponseInit {
  return jsonResponse({ error: message }, status);
}

export async function readJsonBody<T>(request: HttpRequest): Promise<T | null> {
  try {
    const data = await request.json();
    return data as T;
  } catch {
    return null;
  }
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
