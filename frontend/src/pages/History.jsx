import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { deleteAllHistory, deleteHistoryItem, listHistory } from '../api/history.js';
import { ConfirmDialog, EmptyState, ErrorState, Pagination, Skeleton, UrgencyBadge } from '../components/ui.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, statusLabel } from '../utils/format.js';

const LIMIT = 10;

export default function HistoryPage() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [target, setTarget] = useState(null);      // item to delete, or 'ALL'
  const [busy, setBusy] = useState(false);

  const load = useCallback((p) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    return listHistory({ page: p, limit: LIMIT }).then((data) => {
      const pages = Math.max(1, Math.ceil(data.total / LIMIT));
      if (p > pages) { setPage(pages); return; }        // e.g. last item on the last page was deleted
      setState({ data, error: null, loading: false });
    }).catch((error) => setState({ data: null, error, loading: false }));
  }, []);
  useEffect(() => { load(page); }, [page, load]);

  const confirm = async () => {
    setBusy(true);
    try {
      if (target === 'ALL') { await deleteAllHistory(); toast.success('All history deleted.'); setPage(1); await load(1); }
      else { await deleteHistoryItem(target.session_id); toast.success('Check deleted.'); await load(page); }
      setTarget(null);
    } catch (err) { toast.error(err.status === 404 ? 'That check no longer exists.' : err.message); if (err.status === 404) { setTarget(null); load(page); } } finally { setBusy(false); }
  };

  const { data, error, loading } = state; const items = data?.items || [];
  return (
    <div className="max-w-5xl space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Symptom history</h1><p className="text-sm text-slate-500">Only you can see this list.</p></div>
        <button className="btn-danger-outline" onClick={() => setTarget('ALL')} disabled={loading || !data?.total}><Trash2 className="w-4 h-4" />Delete all history</button>
      </div>
      <section className="card p-3 sm:p-5">
        {loading && !data && <div className="space-y-4">{[0, 1, 2, 3].map((i) => <div key={i} className="flex justify-between gap-4"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-5 w-24" /></div>)}</div>}
        {error && <ErrorState error={error} onRetry={() => load(page)} />}
        {data && items.length === 0 && <EmptyState title="No symptom checks yet" text="When you complete a check it will be listed here." action={<Link to="/check" className="btn-primary">Start a check</Link>} />}
        {data && items.length > 0 && (
          <div className={loading ? 'opacity-60 transition-opacity' : ''}>
            <div className="hidden md:grid grid-cols-[8rem_1fr_9rem_10rem_9rem] gap-3 px-2 pb-2 text-xs font-bold text-slate-500 border-b border-slate-200"><span>Date</span><span>Title</span><span>Language / status</span><span>Urgency</span><span>Actions</span></div>
            <ul className="divide-y divide-slate-200">
              {items.map((h) => (
                <li key={h.session_id} className="grid gap-2 md:gap-3 md:grid-cols-[8rem_1fr_9rem_10rem_9rem] items-center py-3 px-2">
                  <span className="text-sm text-slate-500">{formatDate(h.started_at)}</span>
                  <span className="font-semibold break-words">{h.title || 'Untitled check'}</span>
                  <span className="text-sm text-slate-500">{h.language === 'bn' ? 'Bangla' : 'English'} | {statusLabel(h.status)}</span>
                  <span><UrgencyBadge level={h.urgency_level} /></span>
                  <span className="flex items-center gap-3 text-sm font-semibold">
                    <Link to={`/history/${h.session_id}/result`} className="text-teal-700 py-2">View</Link>
                    <button className="text-red-600 py-2" onClick={() => setTarget(h)} aria-label={`Delete ${h.title || 'check'}`}>Delete</button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {data && data.total > 0 && <div className="mt-4 border-t border-slate-200 pt-3"><Pagination page={data.page} limit={LIMIT} total={data.total} onPage={setPage} disabled={loading} /></div>}
      </section>
      <p className="rounded-lg bg-slate-200 text-slate-700 text-sm px-4 py-3">Deleting history is permanent. You will be asked to confirm.</p>
      <ConfirmDialog open={!!target} loading={busy} danger onCancel={() => setTarget(null)} onConfirm={confirm}
        title={target === 'ALL' ? 'Delete all history?' : 'Delete this check?'}
        message={target === 'ALL' ? `This permanently deletes all ${data?.total ?? ''} of your symptom checks and their messages. This cannot be undone.` : `"${target?.title || 'Untitled check'}" and its messages will be permanently deleted. This cannot be undone.`}
        confirmLabel={target === 'ALL' ? 'Delete everything' : 'Delete'} />
    </div>
  );
}
