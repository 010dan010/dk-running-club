import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calendar,
  Clock,
  Footprints,
  HeartHandshake,
  MapPin,
  Trophy,
  Users,
} from 'lucide-react';
import { api } from '../api/client';
import { EventCard } from '../components/EventCard';
import { useAuth } from '../context/AuthContext';
import type { PublicEvent } from '../types';

export function LandingPage() {
  const { isApproved } = useAuth();
  const [events, setEvents] = useState<PublicEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);

  useEffect(() => {
    api
      .listEvents()
      .then((res) => setEvents(res.events.slice(0, 3)))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, [isApproved]);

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
    <div>
      {/* Official DK Running Club Banner */}
      <section className="bg-slate-950 border-b border-white/10">
        <div className="max-w-7xl mx-auto">
          <img
            src="/images/dk-club-banner.jpg"
            alt="Dudley Kingswinford Running Club runners in the iconic blue hoops"
            className="w-full max-h-56 sm:max-h-64 block object-cover object-center"
          />
        </div>
      </section>

      {/* Hero Section — DK Blue Hoops */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 25%, #2563eb 0%, transparent 45%), radial-gradient(circle at 82% 72%, #0284c7 0%, transparent 45%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 lg:pt-10 lg:pb-20">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-sky-300 text-xs font-semibold tracking-wide uppercase mb-4">
                Est. 1984 • Wall Heath, Kingswinford (DY6 0AW)
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] mb-6">
                Come and join{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-blue-400">
                  the blue hoops.
                </span>
              </h1>
              <p className="text-lg sm:text-xl text-slate-300 leading-relaxed mb-8 max-w-2xl">
                Dudley Kingswinford Running Club is built around people — community, camaraderie, and
                the joy of running together. Whether you&apos;re taking your first steps into running
                or you&apos;re a seasoned athlete, our golden rule is simple:{' '}
                <strong className="text-white">nobody gets left behind.</strong>
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/25 transition"
                >
                  View All Club Events
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {isApproved ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-white/10 text-white border border-white/15 hover:bg-white/15 transition"
                  >
                    Go to My Runs
                  </Link>
                ) : (
                  <Link
                    to="/signin"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-white/10 text-white border border-white/15 hover:bg-white/15 transition"
                  >
                    Member Sign In / Request Access
                  </Link>
                )}
              </div>

              <div className="mt-10 pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-slate-300">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Tue &amp; Thu • 6pm &amp; 7pm groups</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>DK Rugby Club, Wall Heath DY6 0AW</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>England Athletics / UKA Affiliated</span>
                </div>
              </div>
            </div>

            <div className="shrink-0 flex justify-center lg:justify-end">
              <img
                src="/images/dk-logo.jpg"
                alt="Dudley Kingswinford Running Club Logo"
                className="w-44 h-44 sm:w-56 sm:h-56 lg:w-64 lg:h-64 rounded-3xl object-cover shadow-2xl ring-4 ring-white/15"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Explore Club Categories (Multi-Page Navigation Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
            Explore DK Running Club
          </p>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            One of the most sociable running clubs in the West Midlands
          </h2>
          <p className="text-slate-600 mt-2 max-w-2xl">
            Founded in 1984 by Dr Dick Blackburn as part of Dudley Kingswinford Rugby Club, we
            welcome runners aged 18+ of every pace and background.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/training"
            className="group bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md hover:border-blue-300 transition flex flex-col"
          >
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition">
              <Footprints className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Training, Track &amp; Beginners
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed flex-1">
              Midweek pace groups (6A–6D &amp; 7A–7D), Sunday long runs, free summer track nights at
              The Dell Stadium, our annual April Beginners course, and Cross Country leagues.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 group-hover:gap-2.5 transition-all">
              View Training Schedule <ArrowRight className="w-4 h-4" />
            </span>
          </Link>

          <Link
            to="/races"
            className="group bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md hover:border-blue-300 transition flex flex-col"
          >
            <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-4 group-hover:bg-sky-600 group-hover:text-white transition">
              <Trophy className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Our Races &amp; DK Grand Prix
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed flex-1">
              Home of the iconic DK 10K, the Gavin Tipper 5K for Action Heart, our New Year&apos;s
              Day Handicap, the annual DK Grand Prix points competition, and the London Marathon
              club ballot.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 group-hover:gap-2.5 transition-all">
              Explore Races &amp; Grand Prix <ArrowRight className="w-4 h-4" />
            </span>
          </Link>

          <Link
            to="/club"
            className="group bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md hover:border-blue-300 transition flex flex-col"
          >
            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Socials, Perks &amp; Committee
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed flex-1">
              Monthly whole-club cob nights, Halloween &amp; Christmas fancy dress runs, clubhouse
              facilities, 20% gym discount, retailer perks, volunteering, and our club committee.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 group-hover:gap-2.5 transition-all">
              Meet the Club <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* Upcoming Events Preview */}
      <section className="bg-white border-y border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-blue-700 font-semibold text-xs uppercase tracking-wider mb-1">
                <Calendar className="w-4 h-4" />
                Next on the Calendar
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Upcoming Club Events
              </h2>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              See all events <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-72 rounded-2xl bg-slate-100 border border-slate-200 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {events.map((evt) => {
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
      </section>

      {/* Bottom Join CTA */}
      {!isApproved && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="rounded-3xl bg-gradient-to-r from-blue-700 to-sky-700 text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-lg">
            <div>
              <div className="inline-flex items-center gap-1.5 text-sky-200 text-xs font-semibold uppercase tracking-wider mb-2">
                <Users className="w-4 h-4" />
                Already a DK Member or Looking to Join?
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Sign in with your Microsoft account or request club access
              </h2>
              <p className="text-blue-100 mt-2 max-w-xl">
                Members can sign up for club runs, track nights, and races right here on{' '}
                <strong>dkrun.club</strong>. Not onboarded yet? Submit an access request at the
                sign-in screen and a club admin will admit you.
              </p>
            </div>
            <Link
              to="/signin?tab=request"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-white text-blue-800 hover:bg-blue-50 transition shrink-0 shadow-sm"
            >
              Request Club Access
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
