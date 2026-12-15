import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Calendar,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { authenticated, principal, profile, isApproved, isAdmin, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            {/* Iconic DK Blue Hoops emblem */}
            <div className="w-9 h-9 rounded-xl bg-blue-700 flex flex-col justify-evenly p-1.5 shadow-sm group-hover:scale-105 transition overflow-hidden">
              <span className="h-1 w-full bg-white rounded-full" />
              <span className="h-1 w-full bg-sky-300 rounded-full" />
              <span className="h-1 w-full bg-white rounded-full" />
            </div>
            <div className="leading-tight">
              <span className="font-extrabold text-lg text-slate-900 tracking-tight block">
                DK Running Club
              </span>
              <span className="text-[10px] font-semibold text-blue-700 tracking-wider uppercase block -mt-0.5">
                Est. 1984 • dkrun.club
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5">
            <NavLink to="/" end className={linkClass}>
              Home
            </NavLink>
            <NavLink to="/events" className={linkClass}>
              Events
            </NavLink>
            <NavLink to="/training" className={linkClass}>
              Training
            </NavLink>
            <NavLink to="/races" className={linkClass}>
              Races &amp; GP
            </NavLink>
            <NavLink to="/club" className={linkClass}>
              Club &amp; Socials
            </NavLink>

            {isApproved && (
              <>
                <span className="h-5 w-px bg-slate-200 mx-1.5" />
                <NavLink to="/dashboard" className={linkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    My Runs
                  </span>
                </NavLink>
                <NavLink to="/profile" className={linkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <User className="w-4 h-4" />
                    Profile
                  </span>
                </NavLink>
              </>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={linkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Admin
                </span>
              </NavLink>
            )}
          </nav>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {authenticated ? (
              <div className="flex items-center gap-3">
                <div className="text-right leading-tight">
                  <div className="text-sm font-semibold text-slate-900">
                    {profile
                      ? `${profile.firstName} ${profile.lastName}`
                      : principal?.displayName || principal?.email}
                  </div>
                  <div className="text-xs text-slate-500">
                    {isAdmin
                      ? 'Club Admin'
                      : isApproved
                        ? 'Club Member'
                        : profile?.status === 'inactive'
                          ? 'Inactive'
                          : profile?.status === 'pending'
                            ? 'Access Pending'
                            : 'Not Onboarded'}
                  </div>
                </div>
                {!isApproved && (
                  <Link
                    to="/signin"
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-100 text-amber-900 hover:bg-amber-200 transition"
                  >
                    Status
                  </Link>
                )}
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                to="/signin"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-700 text-white hover:bg-blue-800 shadow-sm transition"
              >
                Member Sign In
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden py-3 border-t border-slate-100 space-y-1">
            <NavLink to="/" end className={linkClass} onClick={() => setMobileOpen(false)}>
              <span className="block">Home</span>
            </NavLink>
            <NavLink to="/events" className={linkClass} onClick={() => setMobileOpen(false)}>
              <span className="block">Events Calendar</span>
            </NavLink>
            <NavLink to="/training" className={linkClass} onClick={() => setMobileOpen(false)}>
              <span className="block">Training &amp; Beginners</span>
            </NavLink>
            <NavLink to="/races" className={linkClass} onClick={() => setMobileOpen(false)}>
              <span className="block">Our Races &amp; Grand Prix</span>
            </NavLink>
            <NavLink to="/club" className={linkClass} onClick={() => setMobileOpen(false)}>
              <span className="block">Club, Socials &amp; Committee</span>
            </NavLink>
            {isApproved && (
              <>
                <div className="my-2 border-t border-slate-100" />
                <NavLink to="/dashboard" className={linkClass} onClick={() => setMobileOpen(false)}>
                  <span className="block">My Runs</span>
                </NavLink>
                <NavLink to="/profile" className={linkClass} onClick={() => setMobileOpen(false)}>
                  <span className="block">Profile</span>
                </NavLink>
              </>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={linkClass} onClick={() => setMobileOpen(false)}>
                <span className="block">Admin Portal</span>
              </NavLink>
            )}
            <div className="pt-2 border-t border-slate-100">
              {authenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Sign Out ({principal?.email})
                </button>
              ) : (
                <Link
                  to="/signin"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold bg-blue-700 text-white text-center"
                >
                  Member Sign In / Request Access
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
