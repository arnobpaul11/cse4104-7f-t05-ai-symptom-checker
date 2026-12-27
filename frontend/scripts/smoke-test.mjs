// Integration smoke test: drives the frontend's REAL api modules (src/api/*) against a RUNNING backend.
// It creates throw-away accounts with random emails. It never drops or resets anything.
// Usage (backend must be running):  npm run smoke
//   Optional env: SMOKE_ADMIN_EMAIL, SMOKE_ADMIN_PASSWORD  (enables the admin checks)
//                 SMOKE_DATABASE_URL + SMOKE_BACKEND_DIR   (enables history-deletion checks: inserts 3 fake sessions for the throw-away user)
import { createRequire } from 'node:module';
import path from 'node:path';
import * as authApi from '../src/api/auth.js';
import * as profileApi from '../src/api/profile.js';
import * as historyApi from '../src/api/history.js';
import * as contentApi from '../src/api/content.js';
import * as adminApi from '../src/api/admin.js';
import { getHealth } from '../src/api/system.js';
import { setUnauthorizedHandler } from '../src/api/client.js';
import { clearSession, saveSession, getToken } from '../src/utils/tokenStorage.js';

const results = []; let failed = 0;
const check = (name, ok, extra = '') => { results.push({ name, ok, extra }); if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  -> ' + extra : ''}`); };
const skip = (name, why) => { results.push({ name, ok: null }); console.log(`SKIP  ${name}  (${why})`); };
const fails = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };

let unauthorizedCalls = 0; setUnauthorizedHandler(() => { unauthorizedCalls++; });
const stamp = Date.now(); const email = `smoke.${stamp}@example.com`; const password = 'SmokePass123';

// 1 health
const h = await getHealth(); check('Backend health (GET /health) is ok + database connected', h.httpStatus === 200 && h.database === 'connected', JSON.stringify({ status: h.status, database: h.database }));

// 2 public content
const c = await contentApi.getContent('DISCLAIMER', 'en'); check('GET /content?type=DISCLAIMER&lang=en returns body', typeof c.body === 'string' && c.body.length > 10);
const cbn = await contentApi.getContent('DISCLAIMER', 'bn'); check('GET /content (bn) returns body', typeof cbn.body === 'string');
const cbad = await fails(() => contentApi.getContent('NOPE', 'en')); check('GET /content invalid type -> 400 VALIDATION_ERROR', cbad?.status === 400 && cbad.code === 'VALIDATION_ERROR');

// 3 register
const rbad = await fails(() => authApi.register({ full_name: 'A', email: 'bad', password: 'x' }));
check('Register invalid -> 400 with per-field errors', rbad?.status === 400 && !!rbad.fieldErrors.full_name && !!rbad.fieldErrors.email, JSON.stringify(rbad?.fieldErrors));
const reg = await authApi.register({ full_name: 'Smoke Tester', email, password });
check('Register OK -> 201 user, role USER, NO token', reg.role === 'USER' && reg.email === email && !('token' in reg));
const dup = await fails(() => authApi.register({ full_name: 'Smoke Tester', email, password })); check('Register duplicate -> 409 EMAIL_EXISTS', dup?.status === 409 && dup.code === 'EMAIL_EXISTS');

// 4 login
const lbad = await fails(() => authApi.login({ email, password: 'WrongPass999' })); check('Login wrong password -> 401 INVALID_CREDENTIALS', lbad?.status === 401 && lbad.code === 'INVALID_CREDENTIALS');
check('401 on /auth/login does NOT trigger global logout handler', unauthorizedCalls === 0);
const login = await authApi.login({ email, password }); check('Login OK -> {token, expires_in, user}', !!login.token && login.expires_in === 86400 && login.user.role === 'USER');
saveSession(login); check('Token saved and readable by the API client', getToken() === login.token);

// 5 profile
const p1 = await profileApi.getProfile(); check('GET /profile -> {user, health_profile}', p1.user.email === email && p1.health_profile.gender === null);
const p2 = await profileApi.updateProfile({ full_name: 'Smoke Updated', preferred_language: 'bn', date_of_birth: '2002-03-14', gender: 'female', allergies: 'Penicillin', existing_conditions: null, current_medications: null });
check('PUT /profile saves account + health fields', p2.user.full_name === 'Smoke Updated' && p2.user.preferred_language === 'bn' && p2.health_profile.date_of_birth === '2002-03-14' && p2.health_profile.allergies === 'Penicillin');
const p3 = await profileApi.getProfile(); check('GET /profile reflects the update', p3.health_profile.gender === 'female' && p3.user.full_name === 'Smoke Updated');
const pf = await fails(() => profileApi.updateProfile({ full_name: 'Smoke Updated', date_of_birth: '2999-01-01' })); check('PUT /profile future DOB -> 400 with fieldErrors.date_of_birth', pf?.status === 400 && !!pf.fieldErrors.date_of_birth, pf?.message);
const pg = await fails(() => profileApi.updateProfile({ gender: 'robot' })); check('PUT /profile bad gender -> 400', pg?.status === 400);
const pc = await profileApi.updateProfile({ allergies: null }); check('PUT /profile null clears a field', pc.health_profile.allergies === null);

// 6 history
const hist0 = await historyApi.listHistory({ page: 1, limit: 10 }); check('GET /history empty -> {items:[], total:0}', Array.isArray(hist0.items) && hist0.total === 0 && hist0.page === 1);
const hl = await fails(() => historyApi.listHistory({ page: 1, limit: 999 })); check('GET /history limit>50 -> 400', hl?.status === 400);
if (process.env.SMOKE_DATABASE_URL && process.env.SMOKE_BACKEND_DIR) {
  const req = createRequire(path.join(path.resolve(process.env.SMOKE_BACKEND_DIR), 'package.json'));
  const { Client } = req('pg'); const db = new Client({ connectionString: process.env.SMOKE_DATABASE_URL }); await db.connect();
  const { rows: [u] } = await db.query('SELECT user_id FROM users WHERE email=$1', [email]);
  for (const [t, lang, st] of [['Stomach pain', 'en', 'COMPLETED'], ['মাথা ব্যথা', 'bn', 'OPEN'], ['Cough', 'en', 'COMPLETED']]) {
    const { rows: [s] } = await db.query('INSERT INTO chat_sessions (user_id,title,language,status) VALUES ($1,$2,$3,$4) RETURNING session_id', [u.user_id, t, lang, st]);
    if (t === 'Stomach pain') await db.query("INSERT INTO assessments (session_id, urgency_level) VALUES ($1,'SEE_DOCTOR_SOON')", [s.session_id]);
  }
  await db.end();
  const hist = await historyApi.listHistory({ page: 1, limit: 2 }); check('GET /history pagination (limit=2 of 3)', hist.items.length === 2 && hist.total === 3);
  check('GET /history includes title/language/status/urgency', hist.items.every((i) => 'title' in i && 'language' in i && 'status' in i && 'urgency_level' in i), JSON.stringify(hist.items[0]));
  const del1 = await historyApi.deleteHistoryItem(hist.items[0].session_id); check('DELETE /history/:id -> 204', del1 === true);
  const del1b = await fails(() => historyApi.deleteHistoryItem(hist.items[0].session_id)); check('DELETE same id again -> 404', del1b?.status === 404);
  const delBad = await fails(() => historyApi.deleteHistoryItem('not-a-uuid')); check('DELETE /history/not-a-uuid -> 400', delBad?.status === 400);
  check('History total is 2 after deleting one', (await historyApi.listHistory()).total === 2);
  check('DELETE /history?confirm=true -> 204', (await historyApi.deleteAllHistory()) === true);
  check('History empty after delete-all', (await historyApi.listHistory()).total === 0);
} else skip('History pagination + deletion with real rows', 'set SMOKE_DATABASE_URL and SMOKE_BACKEND_DIR to insert test sessions');

// 7 role protection
const forbidden = await fails(() => adminApi.listUsers()); check('Normal user -> GET /admin/users is 403 FORBIDDEN', forbidden?.status === 403 && forbidden.code === 'FORBIDDEN');
check('403 FORBIDDEN does not log the user out', unauthorizedCalls === 0);

// 8 admin
if (process.env.SMOKE_ADMIN_EMAIL && process.env.SMOKE_ADMIN_PASSWORD) {
  clearSession();
  const a = await authApi.login({ email: process.env.SMOKE_ADMIN_EMAIL, password: process.env.SMOKE_ADMIN_PASSWORD }); saveSession(a); check('Admin login -> role ADMIN', a.user.role === 'ADMIN');
  const ul = await adminApi.listUsers({ search: '', page: 1, limit: 10 }); check('GET /admin/users -> {items,total,page,limit}', Array.isArray(ul.items) && ul.total >= 2 && ul.limit === 10);
  check('Admin list has no health/chat fields', ul.items.every((u) => !('allergies' in u) && !('password_hash' in u)));
  const sr = await adminApi.listUsers({ search: `smoke.${stamp}` }); check('Admin search by email finds the test user', sr.total === 1 && sr.items[0].email === email);
  const target = sr.items[0];
  const off = await adminApi.setUserStatus(target.user_id, false); check('PATCH status false -> is_active false', off.is_active === false);
  const lg = await fails(() => authApi.login({ email, password })); check('Deactivated user login -> 403 ACCOUNT_DEACTIVATED', lg?.status === 403 && lg.code === 'ACCOUNT_DEACTIVATED');
  const on = await adminApi.setUserStatus(target.user_id, true); check('PATCH status true -> reactivated', on.is_active === true);
  const adminSelf = (await adminApi.listUsers({ search: process.env.SMOKE_ADMIN_EMAIL })).items[0];
  const self = await fails(() => adminApi.setUserStatus(adminSelf.user_id, false)); check('Admin cannot deactivate self -> 400', self?.status === 400);
  const nf = await fails(() => adminApi.setUserStatus('00000000-0000-4000-8000-000000000000', true)); check('Unknown user id -> 404', nf?.status === 404);
  const pa = await fails(() => profileApi.updateProfile({ full_name: 'Nope Admin' })); check('Admin cannot PUT /profile -> 403 (page is for USER accounts)', pa?.status === 403);
} else skip('Admin checks', 'set SMOKE_ADMIN_EMAIL / SMOKE_ADMIN_PASSWORD');

// 9 session handling
const before = unauthorizedCalls;
saveSession({ token: 'garbage.token.value', expires_in: 60, user: { role: 'USER' } });
const inv = await fails(() => profileApi.getProfile()); check('Invalid JWT -> 401 and global unauthorized handler fires', inv?.status === 401 && unauthorizedCalls === before + 1, inv?.code);
clearSession(); const noTok = await fails(() => profileApi.getProfile()); check('No token -> 401 UNAUTHORIZED', noTok?.status === 401 && noTok.code === 'UNAUTHORIZED');
const fresh = await authApi.login({ email, password }); saveSession(fresh); check('Logout -> 204', (await authApi.logout()) === true);
clearSession();

// 10 network error
const { normalizeError } = await import('../src/api/client.js'); const ne = normalizeError({ code: 'ERR_NETWORK', message: 'Network Error' });
check('Network failure maps to NETWORK_ERROR message', ne.code === 'NETWORK_ERROR' && /backend is running/.test(ne.message));

const pass = results.filter((r) => r.ok === true).length; const sk = results.filter((r) => r.ok === null).length;
console.log(`\n${pass} passed, ${failed} failed, ${sk} skipped (of ${results.length})`);
process.exit(failed ? 1 : 0);
