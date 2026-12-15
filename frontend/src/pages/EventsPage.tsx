import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Search } from 'lucide-react';
import { api } from '../api/client';
import { EventCard } from '../components/EventCard';
import { useAuth } from '../context/AuthContext';
import { EVENT_CATEGORIES, type EventCategory, type PublicEvent } from '../types';

const CATEGORIES: Array<'All' | EventCategory> = ['All', ...EVENT_CATEGORIES];

export function EventsPage() {
  const { isApproved } = useAuth();
  const [events, setEvents] = useState<PublicEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<'All' | EventCategory>('All');
  const [search, setSearch] = useState('');
  const [busyEventId, setBusyEventId] = useState<string | null>(null);

  useEffect(() => {
    api
      .listEvents()
      .then((res) => setEvents(res.events))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load events.'))
      .finally(() => setLoading(false));
  }, [isApproved]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e) => {
      if (category !== 'All' && !(e.categories || []).includes(category)) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.distance.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q)
      );
    });
  }, [events, category, search]);

  async function toggleRegistration(evt: PublicEvent) {
    setBusyEventId(evt.id);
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
      alert(err instanceof Error ? err.message : 'Could not update registration.');
    } finally {
      setBusyEventId(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 text-blue-700 font-semibold text-xs uppercase tracking-wider mb-1">
            <Calendar className="w-4 h-4" />
            Public Club Calendar
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            DK Running Club Events
          </h1>
          <p className="text-slate-600 mt-1">
            All upcoming club runs, summer track sessions, social nights, and races. Sign in as an
            admitted member to book your place.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events, location, distance..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-8">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition cursor-pointer ${
              category === cat
                ? 'bg-blue-700 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-72 rounded-2xl bg-white border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-500 font-medium">No events match your current filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((evt) => {
            const isFull = evt.registeredCount >= evt.maxParticipants && !evt.isRegistered;
            return (
              <EventCard
                key={evt.id}
                event={evt}
                action={
                  isApproved ? (
                    <button
                      type="button"
                      disabled={busyEventId === evt.id || isFull}
                      onClick={() => void toggleRegistration(evt)}
                      className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition cursor-pointer disabled:opacity-50 ${
                        evt.isRegistered
                          ? 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                          : 'bg-blue-700 text-white hover:bg-blue-800 shadow-sm'
                      }`}
                    >
                      {busyEventId === evt.id
                        ? 'Updating...'
                        : evt.isRegistered
                          ? 'Withdraw from Event'
                          : isFull
                            ? 'Event Full'
                            : 'Sign Up for Event'}
                    </button>
                  ) : (
                    <Link
                      to="/signin"
                      className="block w-full text-center py-2.5 px-4 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition"
                    >
                      Sign In to Join Event
                    </Link>
                  )
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
