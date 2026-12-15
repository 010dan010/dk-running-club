import type { HttpRequest, HttpResponseInit } from '@azure/functions';
import type { AuthPrincipal, RunnerProfile } from '../types';
import { getAuthPrincipal } from './auth';
import { errorResponse } from './http';
import { getStorage } from './storage';

export async function ensureRunnerForPrincipal(
  principal: AuthPrincipal
): Promise<RunnerProfile | null> {
  const storage = getStorage();
  let runner = await storage.getRunner(principal.email);

  if (!runner && principal.isBootstrapAdmin) {
    const now = new Date().toISOString();
    const parts = (principal.displayName || '').trim().split(/\s+/);
    runner = await storage.upsertRunner({
      email: principal.email,
      firstName: parts[0] || 'Club',
      lastName: parts.slice(1).join(' ') || 'Admin',
      ukaNumber: '',
      phone: '',
      status: 'approved',
      role: 'admin',
      createdAt: now,
      updatedAt: now,
    });
  } else if (runner && principal.isBootstrapAdmin && (runner.status !== 'approved' || runner.role !== 'admin')) {
    runner = await storage.upsertRunner({
      ...runner,
      status: 'approved',
      role: 'admin',
      updatedAt: new Date().toISOString(),
    });
  }

  return runner;
}

export async function requireAuthenticated(
  request: HttpRequest
): Promise<{ principal: AuthPrincipal; runner: RunnerProfile | null } | { error: HttpResponseInit }> {
  const principal = getAuthPrincipal(request);
  if (!principal) {
    return { error: errorResponse('Sign in with your Microsoft account to continue.', 401) };
  }
  const runner = await ensureRunnerForPrincipal(principal);
  return { principal, runner };
}

export async function requireApprovedRunner(
  request: HttpRequest
): Promise<{ principal: AuthPrincipal; runner: RunnerProfile } | { error: HttpResponseInit }> {
  const auth = await requireAuthenticated(request);
  if ('error' in auth) return auth;
  if (!auth.runner || auth.runner.status !== 'approved') {
    return {
      error: errorResponse(
        'Your club membership has not been approved yet. Please request access or wait for an admin to admit you.',
        403
      ),
    };
  }
  return { principal: auth.principal, runner: auth.runner };
}

export async function requireAdmin(
  request: HttpRequest
): Promise<{ principal: AuthPrincipal; runner: RunnerProfile } | { error: HttpResponseInit }> {
  const auth = await requireApprovedRunner(request);
  if ('error' in auth) return auth;
  if (auth.runner.role !== 'admin') {
    return { error: errorResponse('Admin permissions are required for this action.', 403) };
  }
  return auth;
}
