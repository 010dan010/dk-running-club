export type RunnerStatus = 'pending' | 'approved' | 'declined' | 'inactive';
export type RunnerRole = 'member' | 'admin';
export type EventCategory =
  | 'Cross-Country/Road Relay'
  | 'Parkrun Series'
  | 'Volunteering Series'
  | 'Open Series';

export interface RunnerProfile {
  email: string;
  firstName: string;
  lastName: string;
  ukaNumber: string;
  phone: string;
  status: RunnerStatus;
  role: RunnerRole;
  notes?: string;
  lastVisitedAt?: string;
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
  categories: EventCategory[];
  url?: string;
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

export interface EventAttendeeName {
  firstName: string;
  lastName: string;
}

export interface PublicEvent extends ClubEvent {
  registeredCount: number;
  isRegistered: boolean;
  attendees?: EventAttendeeName[];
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
