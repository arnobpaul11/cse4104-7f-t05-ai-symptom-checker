// Keeps the JWT + user + expiry. Default: sessionStorage (cleared when the tab closes).
// Trade-off (see IntegrationNotes): any browser storage is readable by injected JS (XSS). httpOnly cookies would be
// safer but need backend changes, which Week 07 must not make. React escapes output, the backend sends Helmet headers.
import { TOKEN_STORAGE } from './env.js';

const KEY = 'asc_auth_v1';
const memory = new Map(); // fallback for Node / blocked storage

function store() {
  try {
    const s = TOKEN_STORAGE === 'local' ? window.localStorage : window.sessionStorage;
    s.setItem('__t', '1'); s.removeItem('__t');
    return s;
  } catch {
    return { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v), removeItem: (k) => memory.delete(k) };
  }
}

export function saveSession({ token, expires_in, user }) {
  const expiresAt = Date.now() + (Number(expires_in) || 86400) * 1000;
  store().setItem(KEY, JSON.stringify({ token, user, expiresAt }));
}

export function loadSession() {
  try {
    const raw = store().getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s?.token || !s?.user || !s.expiresAt || Date.now() >= s.expiresAt) { clearSession(); return null; }
    return s;
  } catch { clearSession(); return null; }
}

export function updateStoredUser(patch) {
  const s = loadSession();
  if (s) store().setItem(KEY, JSON.stringify({ ...s, user: { ...s.user, ...patch } }));
}

export function clearSession() { try { store().removeItem(KEY); } catch { /* ignore */ } }
export const getToken = () => loadSession()?.token || null;
