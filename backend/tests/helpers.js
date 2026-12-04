// Shared test helpers. Rate limits are raised here so the functional tests can log in many times;
// tests/ratelimit.test.js checks the real limit in its own process.
process.env.NODE_ENV = 'test';
process.env.BCRYPT_ROUNDS = process.env.BCRYPT_ROUNDS || '4';   // fast hashing in tests only

async function start(env = {}) {
  Object.assign(process.env, { LOGIN_RATE_LIMIT_MAX: '1000', API_RATE_LIMIT_MAX: '100000', ...env });
  const app = require('../src/app');
  const db = require('../src/config/db');
  const server = await new Promise((resolve) => { const s = app.listen(0, () => resolve(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;

  const call = async (method, path, { token, body, raw, headers } = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { ...(body !== undefined || raw ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
      body: raw !== undefined ? raw : body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch { /* non-JSON */ }
    return { status: res.status, body: json, headers: res.headers };
  };

  const stop = async () => { await new Promise((r) => server.close(r)); await db.pool.end(); };
  return { call, db, stop };
}

const uniq = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const newUser = (tag = 'u') => ({ full_name: 'Test User', email: `test.${tag}.${uniq()}@example.com`, password: 'Passw0rd123' });

module.exports = { start, newUser, uniq };
