import { TableClient, RestError } from '@azure/data-tables';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { ClubEvent, EventRegistration, RunnerProfile } from '../types';
import { normalizeEmail } from './auth';

export interface StorageRepository {
  // Runners
  getRunner(email: string): Promise<RunnerProfile | null>;
  listRunners(): Promise<RunnerProfile[]>;
  upsertRunner(runner: RunnerProfile): Promise<RunnerProfile>;

  // Events
  getEvent(id: string): Promise<ClubEvent | null>;
  listEvents(): Promise<ClubEvent[]>;
  upsertEvent(event: ClubEvent): Promise<ClubEvent>;
  deleteEvent(id: string): Promise<void>;

  // Registrations
  listRegistrations(): Promise<EventRegistration[]>;
  listRegistrationsForEvent(eventId: string): Promise<EventRegistration[]>;
  getRegistration(eventId: string, email: string): Promise<EventRegistration | null>;
  createRegistration(reg: EventRegistration): Promise<EventRegistration>;
  deleteRegistration(eventId: string, email: string): Promise<void>;
  deleteRegistrationsForEvent(eventId: string): Promise<void>;
}

function encodeKey(value: string): string {
  return Buffer.from(value, 'utf8').toString('base64url');
}

function isNotFound(err: unknown): boolean {
  return err instanceof RestError && err.statusCode === 404;
}

function isAlreadyExists(err: unknown): boolean {
  return err instanceof RestError && err.statusCode === 409;
}

function parseCategories(entity: Record<string, unknown>): ClubEvent['categories'] {
  const valid = new Set<string>([
    'Cross-Country/Road Relay',
    'Parkrun Series',
    'Volunteering Series',
    'Open Series',
  ]);
  if (typeof entity.categories === 'string' && entity.categories.trim()) {
    try {
      const arr = JSON.parse(entity.categories) as unknown[];
      const filtered = arr.filter((v): v is ClubEvent['categories'][number] =>
        typeof v === 'string' && valid.has(v)
      );
      if (filtered.length > 0) return filtered;
    } catch {
      // fall through
    }
  }
  if (typeof entity.category === 'string' && valid.has(entity.category)) {
    return [entity.category as ClubEvent['categories'][number]];
  }
  return ['Open Series'];
}

class AzureTableStorageRepository implements StorageRepository {
  private runnersTable: TableClient;
  private eventsTable: TableClient;
  private registrationsTable: TableClient;
  private initialized = false;

  constructor(connectionString: string) {
    this.runnersTable = TableClient.fromConnectionString(connectionString, 'Runners');
    this.eventsTable = TableClient.fromConnectionString(connectionString, 'Events');
    this.registrationsTable = TableClient.fromConnectionString(connectionString, 'Registrations');
  }

  private async ensureTables(): Promise<void> {
    if (this.initialized) return;
    for (const table of [this.runnersTable, this.eventsTable, this.registrationsTable]) {
      try {
        await table.createTable();
      } catch (err) {
        if (!isAlreadyExists(err)) throw err;
      }
    }
    this.initialized = true;
  }

  async getRunner(email: string): Promise<RunnerProfile | null> {
    await this.ensureTables();
    const key = encodeKey(normalizeEmail(email));
    try {
      const entity = await this.runnersTable.getEntity<Record<string, unknown>>('RUNNER', key);
      return {
        email: String(entity.email || normalizeEmail(email)),
        firstName: String(entity.firstName || ''),
        lastName: String(entity.lastName || ''),
        ukaNumber: String(entity.ukaNumber || ''),
        phone: String(entity.phone || ''),
        status: (entity.status as RunnerProfile['status']) || 'pending',
        role: (entity.role as RunnerProfile['role']) || 'member',
        notes: entity.notes ? String(entity.notes) : undefined,
        lastVisitedAt: entity.lastVisitedAt ? String(entity.lastVisitedAt) : undefined,
        createdAt: String(entity.createdAt || ''),
        updatedAt: String(entity.updatedAt || ''),
      };
    } catch (err) {
      if (isNotFound(err)) return null;
      throw err;
    }
  }

  async listRunners(): Promise<RunnerProfile[]> {
    await this.ensureTables();
    const result: RunnerProfile[] = [];
    for await (const entity of this.runnersTable.listEntities<Record<string, unknown>>({
      queryOptions: { filter: "PartitionKey eq 'RUNNER'" },
    })) {
      result.push({
        email: String(entity.email || ''),
        firstName: String(entity.firstName || ''),
        lastName: String(entity.lastName || ''),
        ukaNumber: String(entity.ukaNumber || ''),
        phone: String(entity.phone || ''),
        status: (entity.status as RunnerProfile['status']) || 'pending',
        role: (entity.role as RunnerProfile['role']) || 'member',
        notes: entity.notes ? String(entity.notes) : undefined,
        lastVisitedAt: entity.lastVisitedAt ? String(entity.lastVisitedAt) : undefined,
        createdAt: String(entity.createdAt || ''),
        updatedAt: String(entity.updatedAt || ''),
      });
    }
    return result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async upsertRunner(runner: RunnerProfile): Promise<RunnerProfile> {
    await this.ensureTables();
    const normalized: RunnerProfile = {
      ...runner,
      email: normalizeEmail(runner.email),
    };
    await this.runnersTable.upsertEntity(
      {
        partitionKey: 'RUNNER',
        rowKey: encodeKey(normalized.email),
        email: normalized.email,
        firstName: normalized.firstName,
        lastName: normalized.lastName,
        ukaNumber: normalized.ukaNumber,
        phone: normalized.phone,
        status: normalized.status,
        role: normalized.role,
        notes: normalized.notes || '',
        lastVisitedAt: normalized.lastVisitedAt || '',
        createdAt: normalized.createdAt,
        updatedAt: normalized.updatedAt,
      },
      'Replace'
    );
    return normalized;
  }

  async getEvent(id: string): Promise<ClubEvent | null> {
    await this.ensureTables();
    try {
      const entity = await this.eventsTable.getEntity<Record<string, unknown>>('EVENT', id);
      return {
        id: String(entity.rowKey || id),
        title: String(entity.title || ''),
        date: String(entity.date || ''),
        time: String(entity.time || ''),
        location: String(entity.location || ''),
        meetingPoint: String(entity.meetingPoint || ''),
        distance: String(entity.distance || ''),
        categories: parseCategories(entity),
        url: entity.url ? String(entity.url) : undefined,
        description: String(entity.description || ''),
        maxParticipants: Number(entity.maxParticipants || 30),
        createdBy: String(entity.createdBy || ''),
        createdAt: String(entity.createdAt || ''),
      };
    } catch (err) {
      if (isNotFound(err)) return null;
      throw err;
    }
  }

  async listEvents(): Promise<ClubEvent[]> {
    await this.ensureTables();
    const result: ClubEvent[] = [];
    for await (const entity of this.eventsTable.listEntities<Record<string, unknown>>({
      queryOptions: { filter: "PartitionKey eq 'EVENT'" },
    })) {
      result.push({
        id: String(entity.rowKey || ''),
        title: String(entity.title || ''),
        date: String(entity.date || ''),
        time: String(entity.time || ''),
        location: String(entity.location || ''),
        meetingPoint: String(entity.meetingPoint || ''),
        distance: String(entity.distance || ''),
        categories: parseCategories(entity),
        url: entity.url ? String(entity.url) : undefined,
        description: String(entity.description || ''),
        maxParticipants: Number(entity.maxParticipants || 30),
        createdBy: String(entity.createdBy || ''),
        createdAt: String(entity.createdAt || ''),
      });
    }
    return result.sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
  }

  async upsertEvent(event: ClubEvent): Promise<ClubEvent> {
    await this.ensureTables();
    await this.eventsTable.upsertEntity(
      {
        partitionKey: 'EVENT',
        rowKey: event.id,
        title: event.title,
        date: event.date,
        time: event.time,
        location: event.location,
        meetingPoint: event.meetingPoint,
        distance: event.distance,
        categories: JSON.stringify(event.categories),
        url: event.url || '',
        description: event.description,
        maxParticipants: event.maxParticipants,
        createdBy: event.createdBy,
        createdAt: event.createdAt,
      },
      'Replace'
    );
    return event;
  }

  async deleteEvent(id: string): Promise<void> {
    await this.ensureTables();
    try {
      await this.eventsTable.deleteEntity('EVENT', id);
    } catch (err) {
      if (!isNotFound(err)) throw err;
    }
  }

  async listRegistrations(): Promise<EventRegistration[]> {
    await this.ensureTables();
    const result: EventRegistration[] = [];
    for await (const entity of this.registrationsTable.listEntities<Record<string, unknown>>()) {
      result.push({
        eventId: String(entity.partitionKey || ''),
        email: String(entity.email || ''),
        registeredAt: String(entity.registeredAt || ''),
      });
    }
    return result;
  }

  async listRegistrationsForEvent(eventId: string): Promise<EventRegistration[]> {
    await this.ensureTables();
    const safeId = eventId.replace(/'/g, "''");
    const result: EventRegistration[] = [];
    for await (const entity of this.registrationsTable.listEntities<Record<string, unknown>>({
      queryOptions: { filter: `PartitionKey eq '${safeId}'` },
    })) {
      result.push({
        eventId: String(entity.partitionKey || eventId),
        email: String(entity.email || ''),
        registeredAt: String(entity.registeredAt || ''),
      });
    }
    return result.sort((a, b) => a.registeredAt.localeCompare(b.registeredAt));
  }

  async getRegistration(eventId: string, email: string): Promise<EventRegistration | null> {
    await this.ensureTables();
    try {
      const entity = await this.registrationsTable.getEntity<Record<string, unknown>>(
        eventId,
        encodeKey(normalizeEmail(email))
      );
      return {
        eventId,
        email: String(entity.email || normalizeEmail(email)),
        registeredAt: String(entity.registeredAt || ''),
      };
    } catch (err) {
      if (isNotFound(err)) return null;
      throw err;
    }
  }

  async createRegistration(reg: EventRegistration): Promise<EventRegistration> {
    await this.ensureTables();
    const normalized: EventRegistration = {
      ...reg,
      email: normalizeEmail(reg.email),
    };
    await this.registrationsTable.upsertEntity(
      {
        partitionKey: normalized.eventId,
        rowKey: encodeKey(normalized.email),
        email: normalized.email,
        registeredAt: normalized.registeredAt,
      },
      'Replace'
    );
    return normalized;
  }

  async deleteRegistration(eventId: string, email: string): Promise<void> {
    await this.ensureTables();
    try {
      await this.registrationsTable.deleteEntity(eventId, encodeKey(normalizeEmail(email)));
    } catch (err) {
      if (!isNotFound(err)) throw err;
    }
  }

  async deleteRegistrationsForEvent(eventId: string): Promise<void> {
    const regs = await this.listRegistrationsForEvent(eventId);
    for (const r of regs) {
      await this.deleteRegistration(eventId, r.email);
    }
  }
}

interface LocalStoreData {
  runners: RunnerProfile[];
  events: ClubEvent[];
  registrations: EventRegistration[];
}

function createSeedData(): LocalStoreData {
  const now = new Date();
  const addDays = (days: number): string => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };
  const isoNow = now.toISOString();

  return {
    runners: [
      {
        email: 'admin@dkrun.club',
        firstName: 'Jan',
        lastName: 'Burbie',
        ukaNumber: '3849201',
        phone: '07700 900123',
        status: 'approved',
        role: 'admin',
        createdAt: isoNow,
        updatedAt: isoNow,
      },
      {
        email: 'alex.runner@outlook.com',
        firstName: 'Alex',
        lastName: 'Patel',
        ukaNumber: '4120589',
        phone: '07700 900456',
        status: 'approved',
        role: 'member',
        createdAt: isoNow,
        updatedAt: isoNow,
      },
      {
        email: 'sam.new@hotmail.co.uk',
        firstName: 'Sam',
        lastName: 'Okafor',
        ukaNumber: '4958112',
        phone: '07700 900789',
        status: 'pending',
        role: 'member',
        notes: 'Came along to the Tuesday 7B group last week and would love to join the blue hoops!',
        createdAt: isoNow,
        updatedAt: isoNow,
      },
    ],
    events: [
      {
        id: 'evt-tuesday-club-run',
        title: 'Tuesday Evening Club Run (6pm & 7pm Groups)',
        date: addDays(2),
        time: '18:00',
        location: 'DK Rugby Club, Swindon Road, Wall Heath DY6 0AW',
        meetingPoint: 'Clubhouse Car Park (Groups 6A–6D & 7A–7D)',
        distance: '4–8 miles',
        categories: ['Open Series'],
        description:
          'Midweek paced group run led by qualified DK run leaders. Multiple pace groups from 8:00 to 12:30+ min/mile — nobody gets left behind. Bar open afterwards!',
        maxParticipants: 60,
        createdBy: 'admin@dkrun.club',
        createdAt: isoNow,
      },
      {
        id: 'evt-xc-league',
        title: 'Birmingham & Midland Cross Country Fixture',
        date: addDays(9),
        time: '14:00',
        location: 'Sutton Park, Birmingham',
        meetingPoint: 'DK Blue Hoops Gazebo',
        distance: '8K / 10K',
        categories: ['Cross-Country/Road Relay'],
        description:
          'Open to all UKA affiliated DK Running Club members. Spikes or trail shoes recommended.',
        maxParticipants: 40,
        createdBy: 'admin@dkrun.club',
        createdAt: isoNow,
      },
      {
        id: 'evt-dk-10k',
        title: 'DK 10K Road Race',
        date: addDays(21),
        time: '19:15',
        location: 'DK Rugby Club, Wall Heath DY6 0AW',
        meetingPoint: 'Heathbrook Race HQ',
        distance: '10K',
        categories: ['Open Series', 'Volunteering Series'],
        url: 'https://dkrugby.rfu.club/running',
        description:
          'The largest mid-week 10K in the Midlands! Chip-timed on closed, quiet, undulating country roads around Greensforge and Enville. Marshals also welcome.',
        maxParticipants: 100,
        createdBy: 'admin@dkrun.club',
        createdAt: isoNow,
      },
      {
        id: 'evt-parkrun-tour',
        title: 'Monthly Club Parkrun Takeover',
        date: addDays(14),
        time: '09:00',
        location: 'Himley Hall Parkrun',
        meetingPoint: 'Start Line by the Hall',
        distance: '5K',
        categories: ['Parkrun Series', 'Volunteering Series'],
        description:
          'Monthly DK Grand Prix parkrun fixture — run or volunteer to earn club points!',
        maxParticipants: 75,
        createdBy: 'admin@dkrun.club',
        createdAt: isoNow,
      },
    ],
    registrations: [
      {
        eventId: 'evt-tuesday-club-run',
        email: 'admin@dkrun.club',
        registeredAt: isoNow,
      },
      {
        eventId: 'evt-tuesday-club-run',
        email: 'alex.runner@outlook.com',
        registeredAt: isoNow,
      },
      {
        eventId: 'evt-dk-10k',
        email: 'alex.runner@outlook.com',
        registeredAt: isoNow,
      },
    ],
  };
}

class LocalFileStorageRepository implements StorageRepository {
  private filePath: string;

  constructor(filePath: string) {
    this.filePath = filePath;
  }

  private read(): LocalStoreData {
    if (!fs.existsSync(this.filePath)) {
      const seed = createSeedData();
      this.write(seed);
      return seed;
    }
    try {
      const raw = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(raw) as LocalStoreData;
    } catch {
      const seed = createSeedData();
      this.write(seed);
      return seed;
    }
  }

  private write(data: LocalStoreData): void {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf8');
  }

  async getRunner(email: string): Promise<RunnerProfile | null> {
    const target = normalizeEmail(email);
    return this.read().runners.find((r) => normalizeEmail(r.email) === target) || null;
  }

  async listRunners(): Promise<RunnerProfile[]> {
    return this.read().runners.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async upsertRunner(runner: RunnerProfile): Promise<RunnerProfile> {
    const data = this.read();
    const normalized: RunnerProfile = { ...runner, email: normalizeEmail(runner.email) };
    const idx = data.runners.findIndex((r) => normalizeEmail(r.email) === normalized.email);
    if (idx >= 0) {
      data.runners[idx] = normalized;
    } else {
      data.runners.push(normalized);
    }
    this.write(data);
    return normalized;
  }

  async getEvent(id: string): Promise<ClubEvent | null> {
    return this.read().events.find((e) => e.id === id) || null;
  }

  async listEvents(): Promise<ClubEvent[]> {
    return this.read().events.sort((a, b) =>
      `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
    );
  }

  async upsertEvent(event: ClubEvent): Promise<ClubEvent> {
    const data = this.read();
    const idx = data.events.findIndex((e) => e.id === event.id);
    if (idx >= 0) {
      data.events[idx] = event;
    } else {
      data.events.push(event);
    }
    this.write(data);
    return event;
  }

  async deleteEvent(id: string): Promise<void> {
    const data = this.read();
    data.events = data.events.filter((e) => e.id !== id);
    this.write(data);
  }

  async listRegistrations(): Promise<EventRegistration[]> {
    return this.read().registrations;
  }

  async listRegistrationsForEvent(eventId: string): Promise<EventRegistration[]> {
    return this.read()
      .registrations.filter((r) => r.eventId === eventId)
      .sort((a, b) => a.registeredAt.localeCompare(b.registeredAt));
  }

  async getRegistration(eventId: string, email: string): Promise<EventRegistration | null> {
    const target = normalizeEmail(email);
    return (
      this.read().registrations.find(
        (r) => r.eventId === eventId && normalizeEmail(r.email) === target
      ) || null
    );
  }

  async createRegistration(reg: EventRegistration): Promise<EventRegistration> {
    const data = this.read();
    const normalized: EventRegistration = { ...reg, email: normalizeEmail(reg.email) };
    const exists = data.registrations.some(
      (r) => r.eventId === normalized.eventId && normalizeEmail(r.email) === normalized.email
    );
    if (!exists) {
      data.registrations.push(normalized);
      this.write(data);
    }
    return normalized;
  }

  async deleteRegistration(eventId: string, email: string): Promise<void> {
    const data = this.read();
    const target = normalizeEmail(email);
    data.registrations = data.registrations.filter(
      (r) => !(r.eventId === eventId && normalizeEmail(r.email) === target)
    );
    this.write(data);
  }

  async deleteRegistrationsForEvent(eventId: string): Promise<void> {
    const data = this.read();
    data.registrations = data.registrations.filter((r) => r.eventId !== eventId);
    this.write(data);
  }
}

let cachedRepo: StorageRepository | null = null;

export function getStorage(): StorageRepository {
  if (cachedRepo) return cachedRepo;
  const conn = process.env.AZURE_STORAGE_CONNECTION_STRING?.trim();
  if (conn) {
    cachedRepo = new AzureTableStorageRepository(conn);
  } else {
    const localFile = path.resolve(process.cwd(), '.local-data.json');
    cachedRepo = new LocalFileStorageRepository(localFile);
  }
  return cachedRepo;
}
