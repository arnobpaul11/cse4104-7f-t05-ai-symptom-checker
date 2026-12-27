import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { listUsers, setUserStatus } from '../api/admin.js';
import { Badge, Button, ConfirmDialog, EmptyState, ErrorState, Pagination, Skeleton } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate } from '../utils/format.js';

const LIMIT = 10;

function Toggle({ on, disabled, onClick, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={onClick}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${on ? 'bg-teal-700' : 'bg-slate-300'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  );
}

export default function AdminUsers() {
  const { user: me } = useAuth(); const toast = useToast();
  const [input, setInput] = useState(''); const [search, setSearch] = useState(''); const [page, setPage] = useState(1);
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [target, setTarget] = useState(null); const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: null }));
    listUsers({ search, page, limit: LIMIT }).then((data) => setState({ data, error: null, loading: false })).catch((error) => setState({ data: null, error, loading: false }));
  }, [search, page]);
  useEffect(load, [load]);

  const submitSearch = (e) => { e.preventDefault(); setPage(1); setSearch(input.trim()); };
  const apply = async () => {
    setBusy(true);
    try {
      const res = await setUserStatus(target.user_id, !target.is_active);
      setState((s) => ({ ...s, data: { ...s.data, items: s.data.items.map((u) => (u.user_id === res.user_id ? { ...u, is_active: res.is_active } : u)) } }));
      toast.success(res.is_active ? `${target.full_name} reactivated.` : `${target.full_name} deactivated.`); setTarget(null);
    } catch (err) { toast.error(err.message); setTarget(null); } finally { setBusy(false); }
  };

  const { data, error, loading } = state; const items = data?.items || [];
  const isSelf = (u) => u.user_id === me?.user_id;
  return (
    <div className="max-w-6xl space-y-4">
      <h1 className="text-2xl font-bold">Users</h1>
      <form onSubmit={submitSearch} role="search" className="flex gap-2 max-w-xl">
        <label htmlFor="q" className="sr-only">Search by name or email</label>
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" aria-hidden="true" /><input id="q" className="input pl-9" placeholder="Search by name or email" value={input} onChange={(e) => setInput(e.target.value)} maxLength={100} /></div>
        <Button type="submit">Search</Button>
      </form>
      <section className="card p-3 sm:p-5">
        {loading && !data && <div className="space-y-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-6" />)}</div>}
        {error && <ErrorState error={error} onRetry={load} />}
        {data && items.length === 0 && <EmptyState title="No users found" text={search ? `Nothing matches "${search}".` : 'There are no accounts yet.'} />}
        {data && items.length > 0 && (
          <div className={loading ? 'opacity-60' : ''}>
            <table className="hidden md:table w-full text-sm">
              <thead><tr className="text-left text-xs font-bold text-slate-500 border-b border-slate-200"><th className="pb-2 pr-2">Name</th><th className="pb-2 pr-2">Email</th><th className="pb-2 pr-2">Role</th><th className="pb-2 pr-2">Joined</th><th className="pb-2 pr-2">Status</th><th className="pb-2">Active</th></tr></thead>
              <tbody className="divide-y divide-slate-200">{items.map((u) => (
                <tr key={u.user_id}><td className="py-3 pr-2 font-semibold">{u.full_name}</td><td className="py-3 pr-2 text-slate-500 break-all">{u.email}</td>
                  <td className="py-3 pr-2"><Badge tone={u.role === 'ADMIN' ? 'teal' : 'slate'}>{u.role === 'ADMIN' ? 'Admin' : 'User'}</Badge></td><td className="py-3 pr-2 text-slate-500">{formatDate(u.created_at)}</td>
                  <td className="py-3 pr-2"><Badge tone={u.is_active ? 'green' : 'red'}>{u.is_active ? 'Active' : 'Deactivated'}</Badge></td>
                  <td className="py-3"><Toggle on={u.is_active} disabled={isSelf(u)} label={`${u.is_active ? 'Deactivate' : 'Activate'} ${u.full_name}`} onClick={() => setTarget(u)} /></td></tr>))}</tbody>
            </table>
            <ul className="md:hidden divide-y divide-slate-200">{items.map((u) => (
              <li key={u.user_id} className="py-3 flex items-start justify-between gap-3">
                <div className="min-w-0"><p className="font-semibold">{u.full_name}</p><p className="text-sm text-slate-500 break-all">{u.email}</p>
                  <div className="mt-2 flex flex-wrap gap-2"><Badge tone={u.role === 'ADMIN' ? 'teal' : 'slate'}>{u.role === 'ADMIN' ? 'Admin' : 'User'}</Badge><Badge tone={u.is_active ? 'green' : 'red'}>{u.is_active ? 'Active' : 'Deactivated'}</Badge></div>
                  <p className="text-xs text-slate-500 mt-1">Joined {formatDate(u.created_at)}</p></div>
                <Toggle on={u.is_active} disabled={isSelf(u)} label={`${u.is_active ? 'Deactivate' : 'Activate'} ${u.full_name}`} onClick={() => setTarget(u)} />
              </li>))}</ul>
          </div>
        )}
        {data && data.total > 0 && <div className="mt-4 border-t border-slate-200 pt-3"><Pagination page={data.page} limit={LIMIT} total={data.total} onPage={setPage} disabled={loading} /></div>}
        <p className="text-xs text-slate-500 mt-3">No health data or chat content is shown here.</p>
      </section>
      <p className="rounded-lg bg-slate-200 text-slate-700 text-sm px-4 py-3">A deactivated user cannot log in (403). Data is kept until the user deletes it. You cannot deactivate your own account.</p>
      <ConfirmDialog open={!!target} loading={busy} danger={!!target?.is_active} onCancel={() => setTarget(null)} onConfirm={apply}
        title={target?.is_active ? 'Deactivate this account?' : 'Reactivate this account?'}
        message={target?.is_active ? `${target?.full_name} (${target?.email}) will no longer be able to log in, and existing sessions stop working immediately.` : `${target?.full_name} (${target?.email}) will be able to log in again.`}
        confirmLabel={target?.is_active ? 'Deactivate' : 'Reactivate'} />
    </div>
  );
}
