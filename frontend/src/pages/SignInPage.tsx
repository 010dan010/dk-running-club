import { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, ShieldCheck, UserPlus, XCircle } from 'lucide-react';
import { api } from '../api/client';
import { MicrosoftIcon } from '../components/MicrosoftIcon';
import { useAuth } from '../context/AuthContext';

export function SignInPage() {
  const { authenticated, principal, profile, isApproved, signInWithMicrosoft, signOut, refreshAuth } =
    useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'request' ? 'request' : 'signin';
  const [tab, setTab] = useState<'signin' | 'request'>(initialTab);

  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [ukaNumber, setUkaNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (principal?.email) {
      setEmail(principal.email);
      if (!firstName && principal.displayName && !profile) {
        const parts = principal.displayName.trim().split(/\s+/);
        setFirstName(parts[0] || '');
        setLastName(parts.slice(1).join(' '));
      }
    }
    if (profile) {
      setEmail(profile.email);
      setFirstName(profile.firstName);
      setLastName(profile.lastName);
      setUkaNumber(profile.ukaNumber);
      setPhone(profile.phone);
      setNotes(profile.notes || '');
    }
  }, [principal, profile]);

  if (isApproved) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleRequestSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await api.submitAccessRequest({
        email: principal?.email || email,
        firstName,
        lastName,
        ukaNumber,
        phone,
        notes,
      });
      setSuccessMsg(res.message);
      await refreshAuth();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit access request.');
    } finally {
      setSubmitting(false);
    }
  }

  // Case 1: Signed in with Microsoft, already submitted and pending approval
  if (authenticated && profile?.status === 'pending') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-5">
            <Clock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
            Membership Request Pending
          </h1>
          <p className="text-slate-600 text-sm leading-relaxed mb-6">
            Thanks, <span className="font-semibold text-slate-900">{profile.firstName}</span>! Your
            request for <span className="font-mono text-slate-800">{profile.email}</span> is in the
            queue. Once a club admin admits you, you&apos;ll be able to sign up for events right
            away.
          </p>

          <div className="bg-slate-50 rounded-2xl p-4 text-left text-sm space-y-1.5 border border-slate-100 mb-6">
            <div className="flex justify-between">
              <span className="text-slate-500">Name</span>
              <span className="font-medium text-slate-900">
                {profile.firstName} {profile.lastName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">UKA Number</span>
              <span className="font-medium text-slate-900">{profile.ukaNumber || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Phone</span>
              <span className="font-medium text-slate-900">{profile.phone}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void refreshAuth()}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              Check Status
            </button>
            <button
              type="button"
              onClick={signOut}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Case 1b: Signed in with Microsoft, but marked Inactive by an Admin
  if (authenticated && profile?.status === 'inactive') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto mb-5">
            <XCircle className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Membership Inactive</h1>
          <p className="text-slate-600 text-sm leading-relaxed mb-6">
            Your DK Running Club account (<span className="font-mono text-slate-800">{profile.email}</span>) is currently marked{' '}
            <strong>Inactive</strong> and cannot access the member portal. Please contact a club
            admin or email{' '}
            <a href="mailto:dkrunning@mail.com" className="text-blue-700 underline">
              dkrunning@mail.com
            </a>{' '}
            to reactivate your membership.
          </p>
          <button
            type="button"
            onClick={signOut}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  // Case 2: Signed in with Microsoft, but not yet onboarded (no profile) or previously declined
  if (authenticated && (!profile || profile.status === 'declined')) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
          <div className="flex items-center gap-3 mb-4">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                profile?.status === 'declined'
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {profile?.status === 'declined' ? (
                <XCircle className="w-6 h-6" />
              ) : (
                <UserPlus className="w-6 h-6" />
              )}
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                {profile?.status === 'declined'
                  ? 'Previous Request Declined'
                  : 'Complete Your Club Access Request'}
              </h1>
              <p className="text-xs text-slate-500">
                Signed in as <span className="font-mono font-medium">{principal?.email}</span>
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-600 mb-6">
            {profile?.status === 'declined'
              ? 'Your earlier access request was declined. You can update your runner details below and resubmit for review.'
              : 'Welcome! Your Microsoft account is not yet linked to an admitted club profile. Fill in your runner details below to request access from the club admin.'}
          </p>

          <AccessRequestForm
            email={principal?.email || email}
            emailLocked
            firstName={firstName}
            lastName={lastName}
            ukaNumber={ukaNumber}
            phone={phone}
            notes={notes}
            setEmail={setEmail}
            setFirstName={setFirstName}
            setLastName={setLastName}
            setUkaNumber={setUkaNumber}
            setPhone={setPhone}
            setNotes={setNotes}
            submitting={submitting}
            error={error}
            successMsg={successMsg}
            onSubmit={handleRequestSubmit}
          />
        </div>
      </div>
    );
  }

  // Case 3: Public visitor on Sign In / Request Access screen
  return (
    <div className="max-w-xl mx-auto px-4 py-12 sm:py-16">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => {
              setTab('signin');
              setSearchParams({});
            }}
            className={`py-4 text-sm font-semibold transition cursor-pointer ${
              tab === 'signin'
                ? 'bg-white text-slate-900 border-b-2 border-emerald-600'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Member Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('request');
              setSearchParams({ tab: 'request' });
            }}
            className={`py-4 text-sm font-semibold transition cursor-pointer ${
              tab === 'request'
                ? 'bg-white text-slate-900 border-b-2 border-emerald-600'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Request Club Access
          </button>
        </div>

        <div className="p-8">
          {tab === 'signin' ? (
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
                Sign in to DK Running Club
              </h1>
              <p className="text-sm text-slate-600 mb-7 max-w-sm mx-auto">
                Use your personal or work Microsoft account (Outlook, Hotmail, Live, or Microsoft
                365) to access member event sign-ups and your runner profile.
              </p>

              <button
                type="button"
                onClick={() => signInWithMicrosoft('/dashboard')}
                className="w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 font-semibold text-sm hover:bg-slate-50 shadow-sm transition cursor-pointer"
              >
                <MicrosoftIcon className="w-5 h-5" />
                Sign in with Microsoft
              </button>

              <div className="mt-7 pt-6 border-t border-slate-100 text-sm text-slate-600">
                Not onboarded to the club yet?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setTab('request');
                    setSearchParams({ tab: 'request' });
                  }}
                  className="font-semibold text-emerald-700 hover:text-emerald-800 underline underline-offset-2 cursor-pointer"
                >
                  Request access here
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 mb-1">Request Club Access</h1>
              <p className="text-sm text-slate-600 mb-6">
                Enter the Microsoft account email you&apos;ll use to sign in along with your runner
                profile details. A club admin will admit you shortly.
              </p>

              {successMsg ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
                  <h2 className="font-bold text-emerald-950 text-lg mb-1">Request Received!</h2>
                  <p className="text-sm text-emerald-800 mb-5">{successMsg}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSuccessMsg(null);
                      setTab('signin');
                    }}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-700 text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </div>
              ) : (
                <AccessRequestForm
                  email={email}
                  emailLocked={false}
                  firstName={firstName}
                  lastName={lastName}
                  ukaNumber={ukaNumber}
                  phone={phone}
                  notes={notes}
                  setEmail={setEmail}
                  setFirstName={setFirstName}
                  setLastName={setLastName}
                  setUkaNumber={setUkaNumber}
                  setPhone={setPhone}
                  setNotes={setNotes}
                  submitting={submitting}
                  error={error}
                  successMsg={successMsg}
                  onSubmit={handleRequestSubmit}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface AccessRequestFormProps {
  email: string;
  emailLocked: boolean;
  firstName: string;
  lastName: string;
  ukaNumber: string;
  phone: string;
  notes: string;
  setEmail: (v: string) => void;
  setFirstName: (v: string) => void;
  setLastName: (v: string) => void;
  setUkaNumber: (v: string) => void;
  setPhone: (v: string) => void;
  setNotes: (v: string) => void;
  submitting: boolean;
  error: string | null;
  successMsg: string | null;
  onSubmit: (e: React.FormEvent) => void;
}

function AccessRequestForm({
  email,
  emailLocked,
  firstName,
  lastName,
  ukaNumber,
  phone,
  notes,
  setEmail,
  setFirstName,
  setLastName,
  setUkaNumber,
  setPhone,
  setNotes,
  submitting,
  error,
  onSubmit,
}: AccessRequestFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Microsoft Account Email *
        </label>
        <input
          type="email"
          required
          disabled={emailLocked}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@outlook.com"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">First Name *</label>
          <input
            type="text"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Alex"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Last Name *</label>
          <input
            type="text"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Patel"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            UKA Membership Number
          </label>
          <input
            type="text"
            value={ukaNumber}
            onChange={(e) => setUkaNumber(e.target.value)}
            placeholder="e.g. 3849201 (optional if new)"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number *</label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="07700 900123"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Note for Club Admin (optional)
        </label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Tell us a little about your running or who referred you..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 shadow-sm transition cursor-pointer"
      >
        {submitting ? 'Submitting Request...' : 'Submit Access Request'}
      </button>
    </form>
  );
}
