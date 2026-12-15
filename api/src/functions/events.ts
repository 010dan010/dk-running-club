import type { HttpRequest, HttpResponseInit } from '@azure/functions';
import * as crypto from 'node:crypto';
import type { ClubEvent, EventCategory, PublicEvent } from '../types';
import { getAuthPrincipal, normalizeEmail } from '../lib/auth';
import { requireAdmin } from '../lib/guards';
import { errorResponse, jsonResponse, readJsonBody } from '../lib/http';
import { getStorage } from '../lib/storage';

const VALID_CATEGORIES: EventCategory[] = ['Road', 'Trail', 'Track', 'Social', 'Race'];

export async function listEventsHandler(request: HttpRequest): Promise<HttpResponseInit> {
  const storage = getStorage();
  const principal = getAuthPrincipal(request);
  const [events, registrations] = await Promise.all([
    storage.listEvents(),
    storage.listRegistrations(),
  ]);

  const counts = new Map<string, number>();
  const myEvents = new Set<string>();
  const userEmail = principal ? normalizeEmail(principal.email) : null;

  for (const reg of registrations) {
    counts.set(reg.eventId, (counts.get(reg.eventId) || 0) + 1);
    if (userEmail && normalizeEmail(reg.email) === userEmail) {
      myEvents.add(reg.eventId);
    }
  }

  const publicEvents: PublicEvent[] = events.map((evt) => ({
    ...evt,
    registeredCount: counts.get(evt.id) || 0,
    isRegistered: myEvents.has(evt.id),
  }));

  return jsonResponse({ events: publicEvents });
}

interface EventPayload {
  title?: string;
  date?: string;
  time?: string;
  location?: string;
  meetingPoint?: string;
  distance?: string;
  category?: string;
  description?: string;
  maxParticipants?: number;
}

function validateEventPayload(body: EventPayload): string | null {
  if (!body.title?.trim()) return 'Event title is required.';
  if (!body.date?.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(body.date.trim())) {
    return 'Event date must be in YYYY-MM-DD format.';
  }
  if (!body.time?.trim()) return 'Event start time is required.';
  if (!body.location?.trim()) return 'Event location is required.';
  if (!body.distance?.trim()) return 'Event distance is required.';
  if (body.category && !VALID_CATEGORIES.includes(body.category as EventCategory)) {
    return `Category must be one of: ${VALID_CATEGORIES.join(', ')}.`;
  }
  if (
    body.maxParticipants !== undefined &&
    (!Number.isFinite(Number(body.maxParticipants)) || Number(body.maxParticipants) < 1)
  ) {
    return 'Max participants must be at least 1.';
  }
  return null;
}

export async function createEventHandler(request: HttpRequest): Promise<HttpResponseInit> {
  const auth = await requireAdmin(request);
  if ('error' in auth) return auth.error;

  const body = await readJsonBody<EventPayload>(request);
  if (!body) return errorResponse('Invalid JSON payload.', 400);

  const validationError = validateEventPayload(body);
  if (validationError) return errorResponse(validationError, 400);

  const event: ClubEvent = {
    id: `evt-${crypto.randomUUID().slice(0, 8)}`,
    title: body.title!.trim(),
    date: body.date!.trim(),
    time: body.time!.trim(),
    location: body.location!.trim(),
    meetingPoint: (body.meetingPoint ?? '').trim(),
    distance: body.distance!.trim(),
    category: (body.category as EventCategory) || 'Road',
    description: (body.description ?? '').trim(),
    maxParticipants: Math.max(1, Number(body.maxParticipants) || 30),
    createdBy: auth.runner.email,
    createdAt: new Date().toISOString(),
  };

  await getStorage().upsertEvent(event);
  return jsonResponse({ event: { ...event, registeredCount: 0, isRegistered: false } }, 201);
}

export async function updateEventHandler(request: HttpRequest): Promise<HttpResponseInit> {
  const auth = await requireAdmin(request);
  if ('error' in auth) return auth.error;

  const id = request.params.id;
  if (!id) return errorResponse('Event ID is required.', 400);

  const storage = getStorage();
  const existing = await storage.getEvent(id);
  if (!existing) return errorResponse('Event not found.', 404);

  const body = await readJsonBody<EventPayload>(request);
  if (!body) return errorResponse('Invalid JSON payload.', 400);

  const merged: EventPayload = {
    title: body.title ?? existing.title,
    date: body.date ?? existing.date,
    time: body.time ?? existing.time,
    location: body.location ?? existing.location,
    meetingPoint: body.meetingPoint ?? existing.meetingPoint,
    distance: body.distance ?? existing.distance,
    category: body.category ?? existing.category,
    description: body.description ?? existing.description,
    maxParticipants: body.maxParticipants ?? existing.maxParticipants,
  };

  const validationError = validateEventPayload(merged);
  if (validationError) return errorResponse(validationError, 400);

  const updated: ClubEvent = {
    ...existing,
    title: merged.title!.trim(),
    date: merged.date!.trim(),
    time: merged.time!.trim(),
    location: merged.location!.trim(),
    meetingPoint: (merged.meetingPoint ?? '').trim(),
    distance: merged.distance!.trim(),
    category: (merged.category as EventCategory) || existing.category,
    description: (merged.description ?? '').trim(),
    maxParticipants: Math.max(1, Number(merged.maxParticipants) || existing.maxParticipants),
  };

  await storage.upsertEvent(updated);
  const regs = await storage.listRegistrationsForEvent(id);
  return jsonResponse({
    event: {
      ...updated,
      registeredCount: regs.length,
      isRegistered: regs.some((r) => normalizeEmail(r.email) === auth.runner.email),
    },
  });
}

export async function deleteEventHandler(request: HttpRequest): Promise<HttpResponseInit> {
  const auth = await requireAdmin(request);
  if ('error' in auth) return auth.error;

  const id = request.params.id;
  if (!id) return errorResponse('Event ID is required.', 400);

  const storage = getStorage();
  const existing = await storage.getEvent(id);
  if (!existing) return errorResponse('Event not found.', 404);

  await storage.deleteRegistrationsForEvent(id);
  await storage.deleteEvent(id);
  return jsonResponse({ deleted: true, id });
}
