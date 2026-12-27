// Centralised Axios instance: base URL, JWT header, uniform error shape, unauthorised handling.
import axios from 'axios';
import { API_BASE_URL } from '../utils/env.js';
import { getToken } from '../utils/tokenStorage.js';

export const http = axios.create({ baseURL: API_BASE_URL, timeout: 20000, headers: { 'Content-Type': 'application/json' } });

http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let onUnauthorized = null; // AuthContext registers a handler (clear session + redirect to /login)
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

// Auth endpoints that legitimately return 401/403 for bad input must not trigger a global logout.
const SKIP_LOGOUT = ['/auth/login', '/auth/register'];

http.interceptors.response.use(
  (res) => res,
  (err) => {
    const apiErr = normalizeError(err);
    const url = err.config?.url || '';
    const sessionDead = apiErr.status === 401 || (apiErr.status === 403 && apiErr.code === 'ACCOUNT_DEACTIVATED');
    if (sessionDead && !SKIP_LOGOUT.some((p) => url.includes(p)) && onUnauthorized) onUnauthorized(apiErr);
    return Promise.reject(apiErr);
  }
);

// Backend error format: { error: { code, message, details?: [{field, message}] } }
export function normalizeError(err) {
  if (err && err.isApiError) return err;
  const res = err?.response;
  let out;
  if (res) {
    const e = res.data?.error || {};
    const details = Array.isArray(e.details) ? e.details : [];
    const fieldErrors = {};
    for (const d of details) if (d.field && !fieldErrors[d.field]) fieldErrors[d.field] = d.message;
    out = { status: res.status, code: e.code || 'HTTP_ERROR', message: e.message || `Request failed (${res.status}).`, details, fieldErrors };
    if (res.status === 429) out.message = e.message || 'Too many requests. Please wait a moment and try again.';
  } else if (err?.code === 'ECONNABORTED') {
    out = { status: 0, code: 'TIMEOUT', message: 'The server took too long to respond. Please try again.', details: [], fieldErrors: {} };
  } else {
    out = { status: 0, code: 'NETWORK_ERROR', message: `Cannot reach the server at ${API_BASE_URL}. Check that the backend is running.`, details: [], fieldErrors: {} };
  }
  return Object.assign(new Error(out.message), out, { isApiError: true });
}
