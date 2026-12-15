import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Clock,
  Footprints,
  MapPin,
  Medal,
  Sparkles,
  Users,
} from 'lucide-react';

const PACE_GROUPS = [
  { group6: '6A', pace6: '8:00 – 9:15 min/mile', group7: '7A', pace7: '8:45 – 9:30 min/mile' },
  { group6: '6B', pace6: '9:00 – 10:30 min/mile', group7: '7B', pace7: '9:00 – 10:30 min/mile' },
  { group6: '6C', pace6: '10:30 – 12:30 min/mile', group7: '7C', pace7: '10:30 – 12:30 min/mile' },
  { group6: '6D', pace6: '12:30+ min/mile', group7: '7D', pace7: '12:30+ min/mile' },
];

const TRACK_DATES = [
  'Monday 18th May — 6:30pm start',
  'Monday 1st June — 6:30pm start',
  'Monday 6th July — 6:30pm start',
  'Monday 10th August — 6:30pm start',
  'Monday 14th September — 6:30pm start',
];

export function TrainingPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="bg-slate-950 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(circle at 80% 20%, #2563eb 0%, transparent 50%)',
          }}
        />
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 text-sky-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Footprints className="w-4 h-4" />
            Training &amp; Coaching
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
            Club Runs, Track Nights &amp; Beginners
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            Every session is led by a qualified DK run leader and our promise never changes:{' '}
            <strong className="text-white">nobody gets left behind.</strong> Whatever your pace or
            experience, you&apos;ll always have someone to run with.
          </p>
        </div>
      </div>

      {/* Midweek Club Runs & Pace Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900">Midweek Club Runs</h2>
          <p className="text-slate-600 leading-relaxed">
            We meet at <strong>Dudley Kingswinford Rugby Club</strong>, Swindon Road, Wall Heath
            DY6 0AW every <strong>Tuesday and Thursday evening</strong>, with groups setting off at
            both <strong>6:00pm</strong> and <strong>7:00pm</strong>.
          </p>
          <p className="text-slate-600 leading-relaxed">
            Midweek sessions typically cover <strong>4–8 miles</strong> across a full range of paces.
            Routes are posted on our Facebook and WhatsApp groups ahead of each evening, and there
            is no additional session fee for members.
          </p>
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 space-y-2 text-sm text-blue-950">
            <div className="flex items-center gap-2 font-semibold">
              <MapPin className="w-4 h-4 text-blue-700" />
              Dudley Kingswinford Rugby Club, DY6 0AW
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-700" />
              Tuesdays &amp; Thursdays — 6:00pm &amp; 7:00pm
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-700" />
              Sundays — Longer social runs (~8:30am)
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
            <h3 className="font-bold text-slate-900">Approximate Pace Groups</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Four paced groups at 6:00pm and four at 7:00pm every Tuesday &amp; Thursday.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 px-5">6:00pm Group</th>
                  <th className="py-3 px-5">6:00pm Pace</th>
                  <th className="py-3 px-5">7:00pm Group</th>
                  <th className="py-3 px-5">7:00pm Pace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PACE_GROUPS.map((row) => (
                  <tr key={row.group6} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5 font-bold text-blue-700">{row.group6}</td>
                    <td className="py-3.5 px-5 text-slate-700">{row.pace6}</td>
                    <td className="py-3.5 px-5 font-bold text-blue-700">{row.group7}</td>
                    <td className="py-3.5 px-5 text-slate-700">{row.pace7}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Summer Track, Beginners, Cross Country */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
            <Calendar className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">DK Track Sessions (Summer)</h3>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">
            During the lighter months, we host regular free track sessions at{' '}
            <strong>The Dell Stadium</strong> — always a favourite among members whatever your
            current pace.
          </p>
          <ul className="space-y-1.5 text-sm text-slate-700 mt-auto border-t border-slate-100 pt-4">
            {TRACK_DATES.map((d) => (
              <li key={d} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                {d}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">DK Beginners Course</h3>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">
            New to running or coming back after a break? Our structured{' '}
            <strong>Beginners Course starts every April</strong>.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed flex-1">
            With support from experienced DK runners, you&apos;ll ease into running at your own pace
            with plenty of encouragement and fun along the way — graduating together by completing
            the <strong>Gavin Tipper 5K</strong> in June.
          </p>
          <Link
            to="/signin?tab=request"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            Interested in joining? Request access <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
            <Medal className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">
            Cross Country &amp; Road Relays
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">
            Cross Country events are open to all England Athletics / UKA affiliated club members:
          </p>
          <ul className="space-y-2.5 text-sm text-slate-700 flex-1">
            <li>
              <strong>Men&apos;s Team:</strong> Birmingham &amp; District Cross Country League
              (Division 3)
            </li>
            <li>
              <strong>Ladies&apos; Team:</strong> Midland Women&apos;s Cross Country League
              (Division 2)
            </li>
            <li>
              <strong>Road Relays:</strong> Twice-yearly Sutton Park Road Relays
            </li>
          </ul>
          <Link
            to="/events"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            Browse upcoming fixtures <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
