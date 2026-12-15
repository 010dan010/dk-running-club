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

export interface ClubEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  location: string;
  meetingPoint: string;
  distance: string;
  category: EventCategory;
  description: string;
  maxParticipants: number;
  createdBy: string;
  createdAt: string;
}

export interface EventRegistration {
  eventId: string;
  email: string;
  registeredAt: string;
}

export interface PublicEvent extends ClubEvent {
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

export interface AuthPrincipal {
  userId: string;
  email: string;
  displayName?: string;
  identityProvider: string;
  isBootstrapAdmin: boolean;
}
