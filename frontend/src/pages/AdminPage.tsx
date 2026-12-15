import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Calendar,
  Check,
  Download,
  Edit3,
  Plus,
  Shield,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { EventModal } from '../components/EventModal';
import { useAuth } from '../context/AuthContext';
import type { EventInput, EventRosterEntry, PublicEvent, RunnerProfile } from '../types';

export function AdminPage() {
  const { loading: authLoading, isAdmin, profile } = useAuth();
  const [tab, setTab] = useState<'requests' | 'events' | 'members'>('requests');
  const [members, setMembers] = useState<RunnerProfile[]>([]);
  const [events, setEvents] = useState<PublicEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<PublicEvent | null>(null);

  const [rosterEvent, setRosterEvent] = useState<PublicEvent | null>(null);
  const [roster, setRoster] = useState<EventRosterEntry[]>([]);
  const [rosterLoading, setRosterLoading] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      setError(null);
      const [mRes, eRes] = await Promise.all([api.listMembers(), api.listEvents()]);
      setMembers(mRes.members);
      setEvents(eRes.events);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void loadAll();
    }
  }, [isAdmin, loadAll]);

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500">Loading...</div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  const pendingMembers = members.filter((m) => m.status === 'pending');

  function formatLastVisited(iso?: string): string {
    if (!iso) return 'Never';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Never';
    return d.toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  async function handleSetAccess(email: string, access: 'inactive' | 'active' | 'admin') {
    setBusyKey(`access-${email}`);
    setError(null);
    try {
      const res = await api.setMemberAccess(email, access);
      setMembers((prev) => prev.map((m) => (m.email === email ? res.member : m)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update member status.');
    } finally {
      setBusyKey(null);
    }
  }

  async function handleAdmit(email: string) {
    setBusyKey(`admit-${email}`);
    try {
      const res = await api.admitMember(email);
      setMembers((prev) => prev.map((m) => (m.email === email ? res.member : m)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to admit runner.');
    } finally {
      setBusyKey(null);
    }
  }

  async function handleDecline(email: string) {
    setBusyKey(`decline-${email}`);
    try {
      const res = await api.declineMember(email);
      setMembers((prev) => prev.map((m) => (m.email === email ? res.member : m)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to decline runner.');
    } finally {
      setBusyKey(null);
    }
  }

  async function handleSaveEvent(payload: EventInput) {
    if (editingEvent) {
      const res = await api.updateEvent(editingEvent.id, payload);
      setEvents((prev) => prev.map((e) => (e.id === editingEvent.id ? res.event : e)));
    } else {
      const res = await api.createEvent(payload);
      setEvents((prev) =>
        [...prev, res.event].sort((a, b) =>
          `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
        )
      );
    }
  }

  async function handleDeleteEvent(evt: PublicEvent) {
    if (!window.confirm(`Delete "${evt.title}" and all its sign-ups?`)) return;
    setBusyKey(`del-${evt.id}`);
    try {
      await api.deleteEvent(evt.id);
      setEvents((prev) => prev.filter((e) => e.id !== evt.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event.');
    } finally {
      setBusyKey(null);
    }
  }

  async function openRoster(evt: PublicEvent) {
    setRosterEvent(evt);
    setRoster([]);
    setRosterLoading(true);
    try {
      const res = await api.getEventRoster(evt.id);
      setRoster(res.roster);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load event roster.');
      setRosterEvent(null);
    } finally {
      setRosterLoading(false);
    }
  }

  function exportRosterCsv() {
    if (!rosterEvent) return;
    const header = ['First Name', 'Last Name', 'UKA Number', 'Phone', 'Email', 'Signed Up At'];
    const rows = roster.map((r) => [
      r.firstName,
      r.lastName,
      r.ukaNumber,
      r.phone,
      r.email,
      r.registeredAt,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rosterEvent.id}-roster.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold text-xs uppercase tracking-wider mb-1">
            <Shield className="w-4 h-4" />
            Club Administration
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Admin Portal</h1>
          <p className="text-slate-600 mt-1">
            Admit new runners, create running events, and view event rosters.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingEvent(null);
            setShowEventModal(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Running Event
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={() => setTab('requests')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
            tab === 'requests'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          Access Requests
          {pendingMembers.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-400 text-amber-950">
              {pendingMembers.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab('events')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
            tab === 'events'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Events ({events.length})
        </button>

        <button
          type="button"
          onClick={() => setTab('members')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
            tab === 'members'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          Club Members ({members.length})
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading admin dashboard...</div>
      ) : tab === 'requests' ? (
        <div className="space-y-4">
          {pendingMembers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <UserCheck className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-slate-900">All caught up!</h2>
              <p className="text-sm text-slate-500 mt-1">
                There are no pending membership access requests right now.
              </p>
            </div>
          ) : (
            pendingMembers.map((req) => (
              <div
                key={req.email}
                className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      {req.firstName} {req.lastName}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                      Pending Approval
                    </span>
                  </div>
                  <div className="text-sm text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                    <span>
                      <strong>Email:</strong> {req.email}
                    </span>
                    <span>
                      <strong>UKA #:</strong> {req.ukaNumber || 'Not provided'}
                    </span>
                    <span>
                      <strong>Phone:</strong> {req.phone}
                    </span>
                  </div>
                  {req.notes && (
                    <p className="text-sm text-slate-500 italic bg-slate-50 px-3 py-2 rounded-lg mt-2 border border-slate-100">
                      &ldquo;{req.notes}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyKey === `admit-${req.email}`}
                    onClick={() => void handleAdmit(req.email)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    Admit Runner
                  </button>
                  <button
                    type="button"
                    disabled={busyKey === `decline-${req.email}`}
                    onClick={() => void handleDecline(req.email)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 disabled:opacity-50 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    Decline
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : tab === 'events' ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Event</th>
                  <th className="py-3.5 px-5">Date &amp; Time</th>
                  <th className="py-3.5 px-5">Location</th>
                  <th className="py-3.5 px-5">Sign-Ups</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {events.map((evt) => (
                  <tr key={evt.id} className="hover:bg-slate-50/60">
                    <td className="py-4 px-5">
                      <div className="font-bold text-slate-900">{evt.title}</div>
                      <div className="text-xs text-slate-500">
                        {(evt.categories || []).join(', ')} • {evt.distance}
                      </div>
                    </td>
                    <td className="py-4 px-5 text-slate-700 whitespace-nowrap">
                      {evt.date} at {evt.time}
                    </td>
                    <td className="py-4 px-5 text-slate-600">{evt.location}</td>
                    <td className="py-4 px-5">
                      <button
                        type="button"
                        onClick={() => void openRoster(evt)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-semibold text-xs hover:bg-emerald-100 cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        {evt.registeredCount} / {evt.maxParticipants} Roster
                      </button>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEvent(evt);
                          setShowEventModal(true);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={busyKey === `del-${evt.id}`}
                        onClick={() => void handleDeleteEvent(evt)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {events.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-500">
                      No events yet. Click &ldquo;Add Running Event&rdquo; to create one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Runner</th>
                  <th className="py-3.5 px-5">UKA #</th>
                  <th className="py-3.5 px-5">Phone</th>
                  <th className="py-3.5 px-5">Last Visited</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Access Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {members.map((m) => {
                  const isSelf = m.email === profile?.email;
                  const currentLevel: 'inactive' | 'active' | 'admin' | 'other' =
                    m.status === 'approved'
                      ? m.role === 'admin'
                        ? 'admin'
                        : 'active'
                      : m.status === 'inactive'
                        ? 'inactive'
                        : 'other';

                  const badge =
                    m.status === 'approved' && m.role === 'admin'
                      ? { label: 'Admin', cls: 'bg-blue-100 text-blue-800' }
                      : m.status === 'approved'
                        ? { label: 'Active', cls: 'bg-emerald-100 text-emerald-800' }
                        : m.status === 'inactive'
                          ? { label: 'Inactive', cls: 'bg-slate-200 text-slate-700' }
                          : m.status === 'pending'
                            ? { label: 'Pending', cls: 'bg-amber-100 text-amber-800' }
                            : { label: 'Declined', cls: 'bg-rose-100 text-rose-700' };

                  return (
                    <tr key={m.email} className="hover:bg-slate-50/60">
                      <td className="py-4 px-5">
                        <div className="font-bold text-slate-900">
                          {m.firstName} {m.lastName}
                          {isSelf && (
                            <span className="ml-2 text-[11px] font-medium text-slate-400">
                              (You)
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">{m.email}</div>
                      </td>
                      <td className="py-4 px-5 font-mono text-xs text-slate-700">
                        {m.ukaNumber || '—'}
                      </td>
                      <td className="py-4 px-5 text-slate-600 whitespace-nowrap">
                        {m.phone || '—'}
                      </td>
                      <td className="py-4 px-5 text-xs text-slate-600 whitespace-nowrap">
                        {formatLastVisited(m.lastVisitedAt)}
                      </td>
                      <td className="py-4 px-5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        {isSelf ? (
                          <span className="text-xs text-slate-400 font-medium">Admin (Locked)</span>
                        ) : (
                          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                            {(
                              [
                                { id: 'inactive', label: 'Inactive', activeCls: 'bg-slate-700 text-white' },
                                { id: 'active', label: 'Active', activeCls: 'bg-emerald-600 text-white' },
                                { id: 'admin', label: 'Admin', activeCls: 'bg-blue-700 text-white' },
                              ] as const
                            ).map((opt) => {
                              const selected = currentLevel === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  disabled={busyKey === `access-${m.email}`}
                                  onClick={() => void handleSetAccess(m.email, opt.id)}
                                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                                    selected
                                      ? `${opt.activeCls} shadow-xs`
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {members.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-500">
                      No members found yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Event Modal */}
      {showEventModal && (
        <EventModal
          initial={editingEvent}
          onClose={() => {
            setShowEventModal(false);
            setEditingEvent(null);
          }}
          onSubmit={handleSaveEvent}
        />
      )}

      {/* Event Roster Modal */}
      {rosterEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{rosterEvent.title} — Roster</h2>
                <p className="text-xs text-slate-500">
                  {rosterEvent.date} at {rosterEvent.time} • {roster.length} /{' '}
                  {rosterEvent.maxParticipants} runners
                </p>
              </div>
              <div className="flex items-center gap-2">
                {roster.length > 0 && (
                  <button
                    type="button"
                    onClick={exportRosterCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setRosterEvent(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-6">
              {rosterLoading ? (
                <div className="py-8 text-center text-slate-500 text-sm">Loading roster...</div>
              ) : roster.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-sm">
                  No runners have signed up for this event yet.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                      <th className="py-2 pr-4">Runner</th>
                      <th className="py-2 pr-4">UKA #</th>
                      <th className="py-2 pr-4">Phone</th>
                      <th className="py-2">Email</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {roster.map((r) => (
                      <tr key={r.email}>
                        <td className="py-3 pr-4 font-semibold text-slate-900">
                          {r.firstName} {r.lastName}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-slate-700">
                          {r.ukaNumber || '—'}
                        </td>
                        <td className="py-3 pr-4 text-slate-600">{r.phone || '—'}</td>
                        <td className="py-3 text-slate-500 text-xs">{r.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
