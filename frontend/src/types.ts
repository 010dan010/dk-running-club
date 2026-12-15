export type RunnerStatus = 'pending' | 'approved' | 'declined' | 'inactive';
export type RunnerRole = 'member' | 'admin';
export type EventCategory =
  | 'Cross-Country/Road Relay'
  | 'Parkrun Series'
  | 'Volunteering Series'
  | 'Open Series';

export const EVENT_CATEGORIES: EventCategory[] = [
  'Cross-Country/Road Relay',
  'Parkrun Series',
  'Volunteering Series',
  'Open Series',
];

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

export interface EventAttendeeName {
  firstName: string;
  lastName: string;
}

export interface PublicEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  meetingPoint: string;
  distance: string;
  categories: EventCategory[];
  url?: string;
  description: string;
  maxParticipants: number;
  createdBy: string;
  createdAt: string;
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

export interface EventInput {
  title: string;
  date: string;
  time: string;
  location: string;
  meetingPoint: string;
  distance: string;
  categories: EventCategory[];
  url?: string;
  description: string;
  maxParticipants: number;
}
