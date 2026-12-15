import type { HttpRequest, HttpResponseInit } from '@azure/functions';
import type { EventAttendeeName, EventRosterEntry } from '../types';
import { normalizeEmail } from '../lib/auth';
import { requireAdmin, requireApprovedRunner } from '../lib/guards';
import { errorResponse, jsonResponse } from '../lib/http';
import { getStorage } from '../lib/storage';

async function buildAttendees(eventId: string): Promise<EventAttendeeName[]> {
  const storage = getStorage();
  const [regs, runners] = await Promise.all([
    storage.listRegistrationsForEvent(eventId),
    storage.listRunners(),
  ]);
  const runnerMap = new Map(runners.map((r) => [normalizeEmail(r.email), r]));
  return regs.map((r) => {
    const p = runnerMap.get(normalizeEmail(r.email));
    return { firstName: p?.firstName || 'Club', lastName: p?.lastName || 'Runner' };
  });
}

export async function registerForEventHandler(request: HttpRequest): Promise<HttpResponseInit> {
  const auth = await requireApprovedRunner(request);
  if ('error' in auth) return auth.error;

  const eventId = request.params.id;
  if (!eventId) return errorResponse('Event ID is required.', 400);

  const storage = getStorage();
  const event = await storage.getEvent(eventId);
  if (!event) return errorResponse('Event not found.', 404);

  const existing = await storage.getRegistration(eventId, auth.runner.email);
  if (existing) {
    return jsonResponse({ registered: true, registration: existing });
  }

  const currentRegs = await storage.listRegistrationsForEvent(eventId);
  if (currentRegs.length >= event.maxParticipants) {
    return errorResponse('This event is already at full capacity.', 409);
  }

  const registration = await storage.createRegistration({
    eventId,
    email: auth.runner.email,
    registeredAt: new Date().toISOString(),
  });

  const attendees = await buildAttendees(eventId);
  return jsonResponse(
    { registered: true, registration, registeredCount: attendees.length, attendees },
    201
  );
}

export async function unregisterFromEventHandler(request: HttpRequest): Promise<HttpResponseInit> {
  const auth = await requireApprovedRunner(request);
  if ('error' in auth) return auth.error;

  const eventId = request.params.id;
  if (!eventId) return errorResponse('Event ID is required.', 400);

  const storage = getStorage();
  await storage.deleteRegistration(eventId, auth.runner.email);
  const attendees = await buildAttendees(eventId);

  return jsonResponse({ registered: false, registeredCount: attendees.length, attendees });
}

export async function listEventRegistrationsHandler(
  request: HttpRequest
): Promise<HttpResponseInit> {
  const auth = await requireAdmin(request);
  if ('error' in auth) return auth.error;

  const eventId = request.params.id;
  if (!eventId) return errorResponse('Event ID is required.', 400);

  const storage = getStorage();
  const event = await storage.getEvent(eventId);
  if (!event) return errorResponse('Event not found.', 404);

  const [regs, runners] = await Promise.all([
    storage.listRegistrationsForEvent(eventId),
    storage.listRunners(),
  ]);

  const runnerMap = new Map(runners.map((r) => [normalizeEmail(r.email), r]));
  const roster: EventRosterEntry[] = regs.map((reg) => {
    const profile = runnerMap.get(normalizeEmail(reg.email));
    return {
      email: reg.email,
      firstName: profile?.firstName || '',
      lastName: profile?.lastName || '',
      ukaNumber: profile?.ukaNumber || '',
      phone: profile?.phone || '',
      registeredAt: reg.registeredAt,
    };
  });

  return jsonResponse({ event, roster });
}
