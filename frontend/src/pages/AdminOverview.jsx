import { Link } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import { listUsers } from '../api/admin.js';
import { getHealth } from '../api/system.js';
import { ErrorState, Skeleton } from '../components/ui.jsx';
import { useAsync } from '../hooks/useAsync.js';

// Only real numbers are shown. Cards for data the backend cannot provide are marked "Not available yet".
const UNAVAILABLE = ['Total assessments', 'Red flags triggered', 'Active today'];

export default function AdminOverview() {
  const users = useAsync(() => listUsers({ page: 1, limit: 1 }), []);
  const health = useAsync(getHealth, []);
  return (
    <div className="space-y-4 max-w-6xl">
      <div><h1 className="text-2xl font-bold">Overview</h1><p className="text-sm text-slate-500">Aggregate data only. Individual conversations are not visible to admins.</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card p-4"><p className="text-3xl font-bold">{users.loading ? <Skeleton className="h-9 w-16" /> : users.error ? '-' : users.data.total}</p><p className="text-sm text-slate-500 mt-1">Total users</p></div>
        {UNAVAILABLE.map((t) => <div key={t} className="card p-4 bg-slate-50"><p className="text-sm font-semibold text-slate-500">Not available yet</p><p className="text-sm text-slate-500 mt-1">{t}</p></div>)}
      </div>
      {users.error && <div className="card"><ErrorState error={users.error} onRetry={users.reload} /></div>}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-4 sm:p-5"><h2 className="font-semibold text-lg">System health</h2>
          {health.loading ? <Skeleton className="h-5 mt-3 w-48" /> : health.error || health.data?.httpStatus !== 200 ? (
            <p className="mt-3 flex items-center gap-2 text-sm text-red-600"><XCircle className="w-5 h-5" />{health.error ? 'Backend not reachable' : `Backend reports: ${health.data.status}, database ${health.data.database}`}</p>
          ) : <p className="mt-3 flex items-center gap-2 text-sm text-green-700"><CheckCircle2 className="w-5 h-5" />Backend {health.data.status}, database {health.data.database}</p>}
          <p className="text-xs text-slate-500 mt-3">Source: GET /health</p></section>
        <section className="card p-4 sm:p-5"><h2 className="font-semibold text-lg">Charts</h2><p className="text-sm text-slate-500 mt-3">Urgency distribution and daily usage need statistics APIs that are not implemented yet (planned for Week 09).</p>
          <Link to="/admin/users" className="inline-block mt-3 text-sm font-semibold text-teal-700">Manage users</Link></section>
      </div>
    </div>
  );
}
