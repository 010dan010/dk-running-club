import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calendar,
  Flag,
  Heart,
  Sparkles,
  Ticket,
  Trophy,
} from 'lucide-react';

export function RacesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="bg-slate-950 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(circle at 20% 80%, #0284c7 0%, transparent 50%)',
          }}
        />
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 text-sky-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Trophy className="w-4 h-4" />
            Races &amp; Competition
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
            Our Races, DK Grand Prix &amp; Club Ballot
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            From hosting the largest mid-week 10K in the Midlands to our friendly club handicap and
            season-long Grand Prix, there&apos;s always a goal on the horizon.
          </p>
        </div>
      </div>

      {/* Our Flagship Races */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
              Hosted at DK Rugby Club, Wall Heath
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Our Races</h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            View live event calendar <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <article className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                First Wednesday in May • 19:15
              </span>
              <Flag className="w-5 h-5 text-blue-700" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">DK 10K Road Race</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4 flex-1">
              The annual DK 10K is the <strong>largest mid-week 10K race in the Midlands</strong>,
              chip-timed on closed, quiet, undulating country roads starting and finishing at DK
              Rugby Club.
            </p>
            <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3.5 border border-slate-100">
              <strong className="text-slate-900 block mb-1">Awards:</strong>
              Top 3 male and female finishers plus age group winners M40, M45, M50, M55, M60, M70
              and F40, F45, F50, F55, F60, F70.
            </div>
          </article>

          <article className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                Every June • Action Heart Charity
              </span>
              <Heart className="w-5 h-5 text-rose-600" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">Gavin Tipper 5K</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4 flex-1">
              Held every June at Dudley Kingswinford Rugby Club in memory of Gavin Tipper — who
              scored DK&apos;s only try at Twickenham and coached local youth across Black Country
              Triathletes, Tipton Harriers, and Halesowen Cycling Club.
            </p>
            <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3.5 border border-slate-100">
              Proceeds go to <strong>Action Heart</strong>, and the race also serves as the
              graduation run for our annual <strong>DK Beginners</strong> course.
            </div>
          </article>

          <article className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                1st January • 11:00am Start
              </span>
              <Sparkles className="w-5 h-5 text-amber-600" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">
              New Year&apos;s Day Handicap
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4 flex-1">
              A friendly, sociable way to start the new year! Submit your current 5K time when
              pre-registering and we calculate your handicap start so everyone has a shot at the
              finish.
            </p>
            <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3.5 border border-slate-100">
              <strong>£5 entry</strong> paid on the day, marshalled course (open roads), followed by
              tea, coffee, and cake in the DK clubhouse.
            </div>
          </article>
        </div>
      </section>

      {/* Grand Prix + London Marathon Ballot */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
          <div className="inline-flex items-center gap-2 text-blue-700 text-xs font-bold uppercase tracking-wider mb-2">
            <Award className="w-4 h-4" />
            Annual Club Competition
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-3">The DK Grand Prix</h2>
          <p className="text-sm text-slate-600 leading-relaxed mb-5">
            The DK Grand Prix is our annual competition designed to boost race participation,
            encourage volunteering, and add a fun competitive element for everyone. All club members
            are automatically entered.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm mb-2">How It Works</h3>
              <ul className="space-y-1.5 text-sm text-slate-600">
                <li>• ~30 annual races, monthly parkruns, volunteering &amp; cross-country</li>
                <li>• Events range from 1 mile to half marathon</li>
                <li>
                  • Your <strong>best 5 race scores</strong> + <strong>best 7 parkrun scores</strong>{' '}
                  count
                </li>
              </ul>
            </div>
            <div className="bg-blue-50/70 rounded-2xl p-4 border border-blue-100">
              <h3 className="font-bold text-blue-950 text-sm mb-2">How Points Are Earned</h3>
              <ul className="space-y-1.5 text-sm text-blue-900">
                <li>• Completing an event</li>
                <li>• Club finishing position</li>
                <li>• Distance Personal Bests (PBs)</li>
                <li>• Course Personal Bests (PBs)</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-gradient-to-br from-blue-700 to-slate-900 text-white rounded-3xl p-8 flex flex-col justify-between shadow-md">
          <div>
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center mb-5">
              <Ticket className="w-6 h-6 text-sky-300" />
            </div>
            <h2 className="text-2xl font-extrabold mb-3">London Marathon Club Ballot</h2>
            <p className="text-sm text-blue-100 leading-relaxed">
              If you&apos;re an <strong>England Athletics affiliated member</strong> and have been
              with DK Running Club for over a year at the time of the draw, you can enter our
              exclusive club ballot for a guaranteed London Marathon place — with far better odds
              than the public ballot.
            </p>
          </div>
          <div className="mt-6 pt-6 border-t border-white/15 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-sky-200">
              <Calendar className="w-4 h-4" />
              Requires UKA / EA Membership Number
            </div>
            <Link
              to="/signin"
              className="px-4 py-2 rounded-xl bg-white text-blue-800 text-xs font-bold hover:bg-blue-50 transition shrink-0"
            >
              Member Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
