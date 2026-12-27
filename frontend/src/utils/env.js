// Safe reader for Vite env vars (also works when these files run under plain Node for tests/smoke script).
const e = (typeof import.meta !== 'undefined' && import.meta.env) || {};
const proc = (typeof process !== 'undefined' && process.env) || {};
const pick = (k, d) => e[k] ?? proc[k] ?? d;

export const API_BASE_URL = pick('VITE_API_BASE_URL', 'http://localhost:5000/api/v1').replace(/\/+$/, '');
export const HEALTH_URL = pick('VITE_HEALTH_URL', 'http://localhost:5000/health');
export const TOKEN_STORAGE = pick('VITE_TOKEN_STORAGE', 'session') === 'local' ? 'local' : 'session';
