import type { HttpRequest, HttpResponseInit } from '@azure/functions';
import { getAuthPrincipal, normalizeEmail } from '../lib/auth';
import { errorResponse, isValidEmail, jsonResponse, readJsonBody } from '../lib/http';
import { getStorage } from '../lib/storage';

interface AccessRequestBody {
  email?: string;
  firstName?: string;
  lastName?: string;
  ukaNumber?: string;
  phone?: string;
  notes?: string;
}

export async function submitAccessRequestHandler(
  request: HttpRequest
): Promise<HttpResponseInit> {
  const principal = getAuthPrincipal(request);
  const body = await readJsonBody<AccessRequestBody>(request);
  if (!body) return errorResponse('Invalid JSON payload.', 400);

  // If signed in with Microsoft, always use their verified Microsoft email.
  const rawEmail = principal ? principal.email : (body.email ?? '').trim();
  if (!rawEmail || !isValidEmail(rawEmail)) {
    return errorResponse('A valid Microsoft account email address is required.', 400);
  }

  const email = normalizeEmail(rawEmail);
  const firstName = (body.firstName ?? '').trim();
  const lastName = (body.lastName ?? '').trim();
  const ukaNumber = (body.ukaNumber ?? '').trim();
  const phone = (body.phone ?? '').trim();
  const notes = (body.notes ?? '').trim();

  if (!firstName || !lastName) {
    return errorResponse('First name and last name are required.', 400);
  }
  if (!phone) {
    return errorResponse('Phone number is required.', 400);
  }

  const storage = getStorage();
  const existing = await storage.getRunner(email);

  if (existing && existing.status === 'approved') {
    return errorResponse(
      'This Microsoft account is already an approved club member. Please sign in directly.',
      409
    );
  }
  if (existing && existing.status === 'inactive') {
    return errorResponse(
      'This membership is currently marked Inactive. Please contact a DK Running Club admin to reactivate your account.',
      403
    );
  }

  const now = new Date().toISOString();
  const profile = await storage.upsertRunner({
    email,
    firstName,
    lastName,
    ukaNumber,
    phone,
    notes: notes || undefined,
    status: 'pending',
    role: 'member',
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  });

  return jsonResponse(
    {
      message:
        'Access request submitted! A club admin will review your details and admit you shortly.',
      profile,
    },
    existing ? 200 : 201
  );
}
