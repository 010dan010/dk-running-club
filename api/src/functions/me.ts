import type { HttpRequest, HttpResponseInit } from '@azure/functions';
import { getAuthPrincipal } from '../lib/auth';
import { ensureRunnerForPrincipal, requireAuthenticated } from '../lib/guards';
import { errorResponse, jsonResponse, readJsonBody } from '../lib/http';
import { getStorage } from '../lib/storage';

export async function getMeHandler(request: HttpRequest): Promise<HttpResponseInit> {
  const principal = getAuthPrincipal(request);
  if (!principal) {
    return jsonResponse({ authenticated: false, principal: null, profile: null });
  }
  let profile = await ensureRunnerForPrincipal(principal);

  // Record lastVisitedAt when an approved/known member visits the site (throttled to every 5 mins)
  if (profile && profile.status === 'approved') {
    const now = Date.now();
    const prev = profile.lastVisitedAt ? Date.parse(profile.lastVisitedAt) : 0;
    if (!prev || Number.isNaN(prev) || now - prev > 5 * 60 * 1000) {
      profile = await getStorage().upsertRunner({
        ...profile,
        lastVisitedAt: new Date(now).toISOString(),
      });
    }
  }

  return jsonResponse({
    authenticated: true,
    principal: {
      email: principal.email,
      displayName: principal.displayName,
      identityProvider: principal.identityProvider,
    },
    profile,
  });
}

interface UpdateProfileBody {
  firstName?: string;
  lastName?: string;
  ukaNumber?: string;
  phone?: string;
}

export async function updateProfileHandler(request: HttpRequest): Promise<HttpResponseInit> {
  const auth = await requireAuthenticated(request);
  if ('error' in auth) return auth.error;

  if (!auth.runner) {
    return errorResponse('No profile found. Submit an access request first.', 404);
  }

  const body = await readJsonBody<UpdateProfileBody>(request);
  if (!body) return errorResponse('Invalid JSON payload.', 400);

  const firstName = (body.firstName ?? '').trim();
  const lastName = (body.lastName ?? '').trim();
  const ukaNumber = (body.ukaNumber ?? '').trim();
  const phone = (body.phone ?? '').trim();

  if (!firstName || !lastName) {
    return errorResponse('First name and last name are required.', 400);
  }
  if (!phone) {
    return errorResponse('Phone number is required.', 400);
  }

  const updated = await getStorage().upsertRunner({
    ...auth.runner,
    firstName,
    lastName,
    ukaNumber,
    phone,
    updatedAt: new Date().toISOString(),
  });

  return jsonResponse({ profile: updated });
}
