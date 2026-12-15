import { ShieldAlert } from 'lucide-react';
import { isLocalhost } from '../api/client';
import { useAuth } from '../context/AuthContext';

const DEV_PERSONAS = [
  { label: 'Public Visitor', user: null },
  {
    label: 'Admin (Jan)',
    user: { email: 'admin@dkrun.club', name: 'Jan Burbie' },
  },
  {
    label: 'Runner (Alex)',
    user: { email: 'alex.runner@outlook.com', name: 'Alex Patel' },
  },
  {
    label: 'Pending (Sam)',
    user: { email: 'sam.new@hotmail.co.uk', name: 'Sam Okafor' },
  },
  {
    label: 'New MS User',
    user: { email: 'jordan.miles@outlook.com', name: 'Jordan Miles' },
  },
];

export function DevAuthBar() {
  const { principal, switchDevUser } = useAuth();
  if (!isLocalhost()) return null;

  return (
    <div className="bg-amber-950 text-amber-100 text-xs border-b border-amber-800/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Local Dev Mode</span>
          <span className="text-amber-300/80 hidden sm:inline">
            — Simulate Microsoft accounts (hidden in Azure production):
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {DEV_PERSONAS.map((p) => {
            const active =
              (p.user === null && !principal) ||
              (p.user !== null && principal?.email === p.user.email);
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => void switchDevUser(p.user)}
                className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                  active
                    ? 'bg-amber-400 text-amber-950 shadow-sm'
                    : 'bg-amber-900/70 text-amber-100 hover:bg-amber-800'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
