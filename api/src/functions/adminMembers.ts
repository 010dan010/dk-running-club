import type { HttpRequest, HttpResponseInit } from '@azure/functions';
import type { RunnerRole } from '../types';
import { normalizeEmail } from '../lib/auth';
import { requireAdmin } from '../lib/guards';
import { errorResponse, jsonResponse, readJsonBody } from '../lib/http';
import { getStorage } from '../lib/storage';

export async function listMembersHandler(request: HttpRequest): Promise<HttpResponseInit> {
  const auth = await requireAdmin(request);
  if ('error' in auth) return auth.error;

  const runners = await getStorage().listRunners();
  return jsonResponse({ members: runners });
}

interface MemberActionBody {
  email?: string;
  role?: RunnerRole;
}

export async function admitMemberHandler(request: HttpRequest): Promise<HttpResponseInit> {
  const auth = await requireAdmin(request);
  if ('error' in auth) return auth.error;

  const body = await readJsonBody<MemberActionBody>(request);
  const email = body?.email ? normalizeEmail(body.email) : '';
  if (!email) return errorResponse('Member email is required.', 400);

  const storage = getStorage();
  const runner = await storage.getRunner(email);
  if (!runner) return errorResponse('Runner not found.', 404);

  const updated = await storage.upsertRunner({
    ...runner,
    status: 'approved',
    updatedAt: new Date().toISOString(),
  });

  return jsonResponse({ member: updated });
}

export async function declineMemberHandler(request: HttpRequest): Promise<HttpResponseInit> {
  const auth = await requireAdmin(request);
  if ('error' in auth) return auth.error;

  const body = await readJsonBody<MemberActionBody>(request);
  const email = body?.email ? normalizeEmail(body.email) : '';
  if (!email) return errorResponse('Member email is required.', 400);

  if (email === auth.runner.email) {
    return errorResponse('You cannot decline your own admin account.', 400);
  }

  const storage = getStorage();
  const runner = await storage.getRunner(email);
  if (!runner) return errorResponse('Runner not found.', 404);

  const updated = await storage.upsertRunner({
    ...runner,
    status: 'declined',
    role: 'member',
    updatedAt: new Date().toISOString(),
  });

  return jsonResponse({ member: updated });
}

export async function setMemberRoleHandler(request: HttpRequest): Promise<HttpResponseInit> {
  const auth = await requireAdmin(request);
  if ('error' in auth) return auth.error;

  const body = await readJsonBody<MemberActionBody>(request);
  const email = body?.email ? normalizeEmail(body.email) : '';
  const role = body?.role;

  if (!email || (role !== 'admin' && role !== 'member')) {
    return errorResponse('Valid email and role ("admin" or "member") are required.', 400);
  }

  if (email === auth.runner.email && role !== 'admin') {
    return errorResponse('You cannot remove your own admin role.', 400);
  }

  const storage = getStorage();
  const runner = await storage.getRunner(email);
  if (!runner) return errorResponse('Runner not found.', 404);
  if (runner.status !== 'approved') {
    return errorResponse('Only approved members can be assigned a role.', 400);
  }

  const updated = await storage.upsertRunner({
    ...runner,
    role,
    updatedAt: new Date().toISOString(),
  });

  return jsonResponse({ member: updated });
}
