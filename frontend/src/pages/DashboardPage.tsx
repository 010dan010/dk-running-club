import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Award, Calendar, CheckCircle2, User } from 'lucide-react';
import { api } from '../api/client';
import { EventCard } from '../components/EventCard';
import { useAuth } from '../context/AuthContext';
import type { PublicEvent } from '../types';

export function DashboardPage() {
  const { loading: authLoading, isApproved, profile } = useAuth();
  const [events, setEvents] = useState<PublicEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'all' | 'mine'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isApproved) return;
    api
      .listEvents()
      .then((res) => setEvents(res.events))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load events.'))
      .finally(() => setLoading(false));
  }, [isApproved]);

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500">Loading...</div>
    );
  }

  if (!isApproved) {
    return <Navigate to="/signin" replace />;
  }

  const myEvents = events.filter((e) => e.isRegistered);
  const displayed = tab === 'mine' ? myEvents : events;

  async function toggleRegistration(evt: PublicEvent) {
    setBusyId(evt.id);
    setError(null);
    try {
      if (evt.isRegistered) {
        const res = await api.unregisterFromEvent(evt.id);
        setEvents((prev) =>
          prev.map((item) =>
            item.id === evt.id
              ? {
                  ...item,
                  isRegistered: false,
                  registeredCount: res.registeredCount,
                  attendees: res.attendees ?? item.attendees,
                }
              : item
          )
        );
      } else {
        const res = await api.registerForEvent(evt.id);
        setEvents((prev) =>
          prev.map((item) =>
            item.id === evt.id
              ? {
                  ...item,
                  isRegistered: true,
                  registeredCount: res.registeredCount,
                  attendees: res.attendees ?? item.attendees,
                }
              : item
          )
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update sign-up.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome back, {profile?.firstName}
          </h1>
          <p className="text-slate-600 mt-1">
            Sign up for upcoming club runs or manage your booked sessions.
          </p>
        </div>
        <Link
          to="/profile"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-xs self-start"
        >
          <User className="w-4 h-4 text-emerald-600" />
          Edit Runner Profile
        </Link>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900">{myEvents.length}</div>
            <div className="text-xs font-medium text-slate-500">My Signed-Up Runs</div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900">{events.length}</div>
            <div className="text-xs font-medium text-slate-500">Total Upcoming Events</div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-slate-900">
              {profile?.ukaNumber || 'Not set'}
            </div>
            <div className="text-xs font-medium text-slate-500">UKA Membership Number</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => setTab('all')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
            tab === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          All Club Events ({events.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('mine')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
            tab === 'mine'
              ? 'bg-emerald-600 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          My Signed-Up Runs ({myEvents.length})
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 rounded-2xl bg-white border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-600 font-medium mb-3">
            {tab === 'mine'
              ? "You haven't signed up for any upcoming runs yet."
              : 'No events scheduled yet.'}
          </p>
          {tab === 'mine' && (
            <button
              type="button"
              onClick={() => setTab('all')}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              Browse All Events
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayed.map((evt) => {
            const isFull = evt.registeredCount >= evt.maxParticipants && !evt.isRegistered;
            return (
              <EventCard
                key={evt.id}
                event={evt}
                action={
                  <button
                    type="button"
                    disabled={busyId === evt.id || isFull}
                    onClick={() => void toggleRegistration(evt)}
                    className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition cursor-pointer disabled:opacity-50 ${
                      evt.isRegistered
                        ? 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                    }`}
                  >
                    {busyId === evt.id
                      ? 'Updating...'
                      : evt.isRegistered
                        ? 'Withdraw from Event'
                        : isFull
                          ? 'Event Full'
                          : 'Sign Up for Event'}
                  </button>
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
