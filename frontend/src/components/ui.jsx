import { useEffect, useId, useRef, useState } from 'react';
import { AlertTriangle, Eye, EyeOff, Inbox, Loader2, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { URGENCY } from '../utils/format.js';

export function Spinner({ className = 'w-4 h-4' }) { return <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />; }

export function Button({ variant = 'primary', loading = false, children, className = '', ...rest }) {
  return (
    <button className={`btn-${variant} ${className}`} disabled={loading || rest.disabled} {...rest}>
      {loading && <Spinner />}{children}
    </button>
  );
}

export function Skeleton({ className = 'h-4 w-full' }) { return <div className={`animate-pulse rounded bg-slate-200 ${className}`} aria-hidden="true" />; }

export function Field({ label, error, hint, children, htmlFor }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-semibold mb-1">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
      {error && <p id={`${htmlFor}-err`} role="alert" className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}

export function TextInput({ id, error, className = '', ...rest }) {
  return <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={`input ${error ? 'input-error' : ''} ${className}`} {...rest} />;
}

export function PasswordInput({ id, error, ...rest }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <TextInput id={id} error={error} type={show ? 'text' : 'password'} className="pr-12" {...rest} />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}
        className="absolute right-1 top-1/2 -translate-y-1/2 p-2 text-teal-700 hover:text-teal-800">
        {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    </div>
  );
}

const TONES = { green: 'bg-green-100 text-green-700', amber: 'bg-amber-100 text-amber-700', red: 'bg-red-100 text-red-600', teal: 'bg-teal-100 text-teal-800', slate: 'bg-slate-200 text-slate-700' };
export function Badge({ tone = 'slate', children }) { return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${TONES[tone]}`}>{children}</span>; }

// Urgency uses icon + text, never colour alone (design system rule).
export function UrgencyBadge({ level }) {
  const u = URGENCY[level];
  if (!u) return <Badge tone="slate">Not assessed yet</Badge>;
  return <Badge tone={u.tone}>{u.tone === 'red' && <AlertTriangle className="w-3 h-3 mr-1" aria-hidden="true" />}{u.label}</Badge>;
}

export function Alert({ tone = 'red', children, className = '' }) {
  const t = { red: 'border-red-600 bg-red-50 text-red-700', amber: 'border-amber-500 bg-amber-100 text-amber-700', green: 'border-green-600 bg-green-50 text-green-700', slate: 'border-slate-300 bg-slate-200 text-slate-700' }[tone];
  return <div role={tone === 'red' ? 'alert' : 'status'} className={`rounded-lg border px-3 py-2 text-sm ${t} ${className}`}>{children}</div>;
}

export function EmptyState({ title, text, action, icon: Icon = Inbox }) {
  return (
    <div className="text-center py-10 px-4">
      <Icon className="w-10 h-10 mx-auto text-slate-300" aria-hidden="true" />
      <p className="mt-3 font-semibold">{title}</p>
      {text && <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="text-center py-10 px-4" role="alert">
      <AlertTriangle className="w-10 h-10 mx-auto text-red-600" aria-hidden="true" />
      <p className="mt-3 font-semibold">Something went wrong</p>
      <p className="text-sm text-slate-500 mt-1">{error?.message || 'Unknown error.'}</p>
      {onRetry && <button onClick={onRetry} className="btn-outline mt-4"><RefreshCw className="w-4 h-4" />Try again</button>}
    </div>
  );
}

export function Pagination({ page, limit, total, onPage, disabled }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <span className="text-slate-500">Showing {from}-{to} of {total}</span>
      <div className="flex items-center gap-2">
        <button className="btn-ghost" disabled={disabled || page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft className="w-4 h-4" />Prev</button>
        <span className="text-slate-500 hidden sm:inline">Page {page} of {pages}</span>
        <button className="btn-ghost" disabled={disabled || page >= pages} onClick={() => onPage(page + 1)}>Next<ChevronRight className="w-4 h-4" /></button>
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', danger = true, loading = false, onConfirm, onCancel }) {
  const ref = useRef(null); const id = useId();
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    ref.current?.querySelector('[data-cancel]')?.focus();
    const onKey = (e) => { if (e.key === 'Escape' && !loading) onCancel(); };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [open, loading, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-3" onMouseDown={(e) => { if (e.target === e.currentTarget && !loading) onCancel(); }}>
      <div ref={ref} role="alertdialog" aria-modal="true" aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`} className="card w-full max-w-md p-5 shadow-xl">
        <h2 id={`${id}-t`} className="text-lg font-semibold">{title}</h2>
        <p id={`${id}-d`} className="text-sm text-slate-500 mt-2">{message}</p>
        <div className="mt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button data-cancel className="btn-ghost" onClick={onCancel} disabled={loading}>Cancel</button>
          <Button variant={danger ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}
