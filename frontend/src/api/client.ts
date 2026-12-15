import type {
  EventAttendeeName,
  EventInput,
  EventRosterEntry,
  MeResponse,
  PublicEvent,
  RunnerProfile,
  RunnerRole,
} from '../types';

const DEV_USER_STORAGE_KEY = 'stride_dev_user';

export interface DevUser {
  email: string;
  name: string;
}

export function isLocalhost(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );
}

export function getDevUser(): DevUser | null {
  if (!isLocalhost()) return null;
  try {
    const raw = localStorage.getItem(DEV_USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DevUser) : null;
  } catch {
    return null;
  }
}

export function setDevUser(user: DevUser | null): void {
  if (!isLocalhost()) return;
  if (user) {
    localStorage.setItem(DEV_USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(DEV_USER_STORAGE_KEY);
  }
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const devUser = getDevUser();
  if (devUser) {
    headers.set('x-dev-user-email', devUser.email);
    headers.set('x-dev-user-name', devUser.name);
  }

  const res = await fetch(path, {
    ...init,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getMe: () => apiFetch<MeResponse>('/api/me'),

  updateProfile: (payload: {
    firstName: string;
    lastName: string;
    ukaNumber: string;
    phone: string;
  }) =>
    apiFetch<{ profile: RunnerProfile }>('/api/me/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  submitAccessRequest: (payload: {
    email?: string;
    firstName: string;
    lastName: string;
    ukaNumber: string;
    phone: string;
    notes?: string;
  }) =>
    apiFetch<{ message: string; profile: RunnerProfile }>('/api/access-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listEvents: () => apiFetch<{ events: PublicEvent[] }>('/api/events'),

  createEvent: (payload: EventInput) =>
    apiFetch<{ event: PublicEvent }>('/api/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateEvent: (id: string, payload: EventInput) =>
    apiFetch<{ event: PublicEvent }>(`/api/events/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteEvent: (id: string) =>
    apiFetch<{ deleted: boolean; id: string }>(`/api/events/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  registerForEvent: (id: string) =>
    apiFetch<{ registered: boolean; registeredCount: number; attendees?: EventAttendeeName[] }>(
      `/api/events/${encodeURIComponent(id)}/register`,
      { method: 'POST' }
    ),

  unregisterFromEvent: (id: string) =>
    apiFetch<{ registered: boolean; registeredCount: number; attendees?: EventAttendeeName[] }>(
      `/api/events/${encodeURIComponent(id)}/register`,
      { method: 'DELETE' }
    ),

  getEventRoster: (id: string) =>
    apiFetch<{ event: PublicEvent; roster: EventRosterEntry[] }>(
      `/api/events/${encodeURIComponent(id)}/registrations`
    ),

  listMembers: () => apiFetch<{ members: RunnerProfile[] }>('/api/members'),

  admitMember: (email: string) =>
    apiFetch<{ member: RunnerProfile }>('/api/members/admit', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  declineMember: (email: string) =>
    apiFetch<{ member: RunnerProfile }>('/api/members/decline', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  setMemberRole: (email: string, role: RunnerRole) =>
    apiFetch<{ member: RunnerProfile }>('/api/members/role', {
      method: 'POST',
      body: JSON.stringify({ email, role }),
    }),

  setMemberAccess: (email: string, access: 'inactive' | 'active' | 'admin') =>
    apiFetch<{ member: RunnerProfile }>('/api/members/access', {
      method: 'POST',
      body: JSON.stringify({ email, access }),
    }),
};
