export type RunnerStatus = 'pending' | 'approved' | 'declined';
export type RunnerRole = 'member' | 'admin';
export type EventCategory = 'Road' | 'Trail' | 'Track' | 'Social' | 'Race';

export interface RunnerProfile {
  email: string;
  firstName: string;
  lastName: string;
  ukaNumber: string;
  phone: string;
  status: RunnerStatus;
  role: RunnerRole;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthPrincipal {
  email: string;
  displayName?: string;
  identityProvider: string;
}

export interface MeResponse {
  authenticated: boolean;
  principal: AuthPrincipal | null;
  profile: RunnerProfile | null;
}

export interface PublicEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  meetingPoint: string;
  distance: string;
  category: EventCategory;
  description: string;
  maxParticipants: number;
  createdBy: string;
  createdAt: string;
  registeredCount: number;
  isRegistered: boolean;
}

export interface EventRosterEntry {
  email: string;
  firstName: string;
  lastName: string;
  ukaNumber: string;
  phone: string;
  registeredAt: string;
}

export interface EventInput {
  title: string;
  date: string;
  time: string;
  location: string;
  meetingPoint: string;
  distance: string;
  category: EventCategory;
  description: string;
  maxParticipants: number;
}
