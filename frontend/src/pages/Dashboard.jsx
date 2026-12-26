import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getProfile } from '../api/profile.js';
import { listHistory } from '../api/history.js';
import Disclaimer from '../components/Disclaimer.jsx';
import LangToggle from '../components/LangToggle.jsx';
import { Skeleton, ErrorState, EmptyState, UrgencyBadge } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { firstName, formatDate } from '../utils/format.js';

// Profile completeness = how many of the 5 optional health-profile fields are filled (real data, no invented numbers).
const FIELDS = ['date_of_birth', 'gender', 'allergies', 'existing_conditions', 'current_medications'];

export default function Dashboard() {
  const { user } = useAuth(); const nav = useNavigate();
  const profile = useAsync(getProfile, []);
  const history = useAsync(() => listHistory({ page: 1, limit: 5 }), []);
  const hp = profile.data?.health_profile;
  const done = hp ? FIELDS.filter((k) => hp[k]).length : 0; const pct = Math.round((done / FIELDS.length) * 100);

  return (
    <div className="space-y-4 max-w-6xl">
      <h1 className="text-2xl sm:text-3xl font-bold">Hello, {firstName(profile.data?.user?.full_name || user?.full_name)}</h1>
      <Disclaimer />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <section className="rounded-card bg-teal-700 text-white p-5 sm:p-6">
            <h2 className="text-xl font-bold">How are you feeling today?</h2>
            <p className="text-teal-100 mt-1 text-sm">Start a guided symptom chat in Bangla or English.</p>
            <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3 text-sm"><span>Chat language</span><LangToggle label="Chat language" /></div>
              <button onClick={() => nav('/check')} className="btn bg-white text-teal-700 hover:bg-teal-50 h-12 px-6 text-base">Start new check</button>
            </div>
          </section>

          <div className="grid grid-cols-2 gap-3">
            <div className="card p-4">{history.loading ? <Skeleton className="h-9 w-16" /> : <p className="text-3xl font-bold">{history.error ? '-' : history.data.total}</p>}<p className="text-sm text-slate-500 mt-1">Total checks</p></div>
            <div className="card p-4">{profile.loading ? <Skeleton className="h-9 w-16" /> : <p className="text-3xl font-bold">{profile.error ? '-' : `${pct}%`}</p>}<p className="text-sm text-slate-500 mt-1">Health profile complete</p></div>
          </div>

          <section className="card p-4 sm:p-5" aria-labelledby="recent">
            <div className="flex items-center justify-between"><h2 id="recent" className="font-semibold text-lg">Recent checks</h2><Link to="/history" className="text-sm font-semibold text-teal-700">View all</Link></div>
            <div className="mt-3">
              {history.loading && <div className="space-y-4">{[0, 1, 2].map((i) => <div key={i} className="space-y-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-1/4" /></div>)}</div>}
              {history.error && <ErrorState error={history.error} onRetry={history.reload} />}
              {history.data && history.data.items.length === 0 && <EmptyState title="No checks yet" text="Your symptom checks will appear here." action={<Link to="/check" className="btn-primary">Start your first check</Link>} />}
              {history.data && history.data.items.length > 0 && (
                <ul className="divide-y divide-slate-200">
                  {history.data.items.map((h) => (
                    <li key={h.session_id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0"><p className="font-semibold truncate">{h.title || 'Untitled check'}</p><p className="text-xs text-slate-500">{formatDate(h.started_at)}</p></div>
                      <UrgencyBadge level={h.urgency_level} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="card p-4 sm:p-5">
            <h2 className="font-semibold text-lg">Complete your health profile</h2>
            {profile.loading ? <Skeleton className="h-3 mt-4" /> : profile.error ? <p className="text-sm text-red-600 mt-3">Could not load your profile.</p> : (
              <>
                <div className="mt-4 h-2.5 rounded-full bg-slate-200" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completeness"><div className="h-full rounded-full bg-teal-700" style={{ width: `${pct}%` }} /></div>
                <p className="text-sm text-slate-500 mt-2">{pct}% complete</p>
              </>
            )}
            <p className="text-sm text-slate-500 mt-2">Age, allergies and conditions will help the assistant give better guidance once AI is connected.</p>
            <Link to="/profile" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-teal-700">Update profile <ArrowRight className="w-4 h-4" /></Link>
          </section>
          <section className="card p-4 sm:p-5"><div className="flex items-center justify-between"><h2 className="font-semibold text-lg">Your patterns</h2><span className="rounded-full bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1">Planned</span></div>
            <p className="text-sm text-slate-500 mt-3">Symptom pattern charts need assessment data and are planned for a later week.</p></section>
        </aside>
      </div>
    </div>
  );
}
