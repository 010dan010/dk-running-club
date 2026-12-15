import { Calendar, CheckCircle2, Clock, MapPin, Navigation, Users } from 'lucide-react';
import type { EventCategory, PublicEvent } from '../types';

const CATEGORY_STYLES: Record<EventCategory, string> = {
  Road: 'bg-sky-50 text-sky-700 border-sky-200',
  Trail: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Track: 'bg-amber-50 text-amber-700 border-amber-200',
  Race: 'bg-rose-50 text-rose-700 border-rose-200',
  Social: 'bg-violet-50 text-violet-700 border-violet-200',
};

function formatDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

interface EventCardProps {
  event: PublicEvent;
  action?: React.ReactNode;
}

export function EventCard({ event, action }: EventCardProps) {
  const spotsLeft = Math.max(0, event.maxParticipants - event.registeredCount);
  const pct = Math.min(100, Math.round((event.registeredCount / Math.max(1, event.maxParticipants)) * 100));

  return (
    <article className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden">
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                CATEGORY_STYLES[event.category] || CATEGORY_STYLES.Road
              }`}
            >
              {event.category}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-900 text-white">
              {event.distance}
            </span>
          </div>
          {event.isRegistered && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Signed Up
            </span>
          )}
        </div>

        <h3 className="text-xl font-bold text-slate-900 mb-2 leading-snug">{event.title}</h3>
        <p className="text-sm text-slate-600 mb-5 leading-relaxed flex-1">
          {event.description || 'Club running session — all paces welcome.'}
        </p>

        <div className="space-y-2 text-sm text-slate-600 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium text-slate-800">{formatDate(event.date)}</span>
            <span className="text-slate-300">•</span>
            <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="truncate">{event.location}</span>
          </div>
          {event.meetingPoint && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Navigation className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">Meet at: {event.meetingPoint}</span>
            </div>
          )}
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              {event.registeredCount} / {event.maxParticipants} runners
            </span>
            <span
              className={`font-semibold ${
                spotsLeft === 0
                  ? 'text-rose-600'
                  : spotsLeft <= 5
                    ? 'text-amber-600'
                    : 'text-emerald-700'
              }`}
            >
              {spotsLeft === 0 ? 'Full' : `${spotsLeft} spots left`}
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                spotsLeft === 0 ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {action && (
        <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100">{action}</div>
      )}
    </article>
  );
}
