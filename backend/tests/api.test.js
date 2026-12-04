const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { start, newUser } = require('./helpers');

let t; // { call, db, stop }
const created = [];

before(async () => { t = await start(); });
after(async () => {
  await t.db.query("DELETE FROM users WHERE email LIKE 'test.%@example.com'");
  await t.stop();
});

async function registerAndLogin(tag) {
  const u = newUser(tag);
  const r = await t.call('POST', '/api/v1/auth/register', { body: u });
  assert.equal(r.status, 201);
  const l = await t.call('POST', '/api/v1/auth/login', { body: { email: u.email, password: u.password } });
  assert.equal(l.status, 200);
  created.push(u.email);
  return { ...u, user_id: r.body.user_id, token: l.body.token };
}

describe('Health and routing', () => {
  test('GET /health reports server and database up', async () => {
    const r = await t.call('GET', '/health');
    assert.equal(r.status, 200);
    assert.equal(r.body.database, 'connected');
  });
  test('unknown route returns 404 JSON, not an HTML stack trace', async () => {
    const r = await t.call('GET', '/api/v1/does-not-exist');
    assert.equal(r.status, 404);
    assert.equal(r.body.error.code, 'NOT_FOUND');
  });
  test('malformed JSON returns 400 and does not crash the server', async () => {
    const r = await t.call('POST', '/api/v1/auth/login', { raw: '{"email": "a@b.com", ' });
    assert.equal(r.status, 400);
    assert.equal(r.body.error.code, 'INVALID_JSON');
    assert.equal((await t.call('GET', '/health')).status, 200);
  });
  test('security headers are set and X-Powered-By is hidden', async () => {
    const r = await t.call('GET', '/health');
    assert.equal(r.headers.get('x-powered-by'), null);
    assert.ok(r.headers.get('x-content-type-options'));
  });
});

describe('A1 POST /auth/register', () => {
  test('creates a USER and never returns the password or hash', async () => {
    const u = newUser('reg');
    const r = await t.call('POST', '/api/v1/auth/register', { body: u });
    assert.equal(r.status, 201);
    assert.equal(r.body.email, u.email);
    assert.equal(r.body.role, 'USER');
    assert.ok(r.body.user_id);
    assert.equal(JSON.stringify(r.body).includes('password'), false);
  });
  test('password is stored as a bcrypt hash, not plain text', async () => {
    const u = newUser('hash');
    await t.call('POST', '/api/v1/auth/register', { body: u });
    const { rows } = await t.db.query('SELECT password_hash FROM users WHERE email = $1', [u.email]);
    assert.notEqual(rows[0].password_hash, u.password);
    assert.match(rows[0].password_hash, /^\$2[aby]\$\d{2}\$/);
  });
  test('email is stored lower-case and duplicate (any case) returns 409', async () => {
    const u = newUser('dup');
    u.email = u.email.replace('test.', 'test.').toUpperCase().replace('@EXAMPLE.COM', '@example.com');
    const first = await t.call('POST', '/api/v1/auth/register', { body: u });
    assert.equal(first.status, 201);
    assert.equal(first.body.email, u.email.toLowerCase());
    const again = await t.call('POST', '/api/v1/auth/register', { body: { ...u, email: u.email.toLowerCase() } });
    assert.equal(again.status, 409);
    assert.equal(again.body.error.code, 'EMAIL_EXISTS');
  });
  test('a client cannot register itself as ADMIN (extra field rejected)', async () => {
    const r = await t.call('POST', '/api/v1/auth/register', { body: { ...newUser('priv'), role: 'ADMIN' } });
    assert.equal(r.status, 400);
  });
  for (const [name, patch, field] of [
    ['short password', { password: 'abc123' }, 'password'],
    ['password without a number', { password: 'onlyletters' }, 'password'],
    ['password longer than 72 bytes', { password: 'a1'.repeat(40) }, 'password'],
    ['invalid email', { email: 'not-an-email' }, 'email'],
    ['missing name', { full_name: '' }, 'full_name'],
  ]) {
    test(`rejects ${name} with 400 VALIDATION_ERROR`, async () => {
      const r = await t.call('POST', '/api/v1/auth/register', { body: { ...newUser('bad'), ...patch } });
      assert.equal(r.status, 400);
      assert.equal(r.body.error.code, 'VALIDATION_ERROR');
      assert.ok(r.body.error.details.some((d) => d.field === field));
    });
  }
  test('empty body returns 400, not 500', async () => {
    const r = await t.call('POST', '/api/v1/auth/register', { body: {} });
    assert.equal(r.status, 400);
  });
});

describe('A2 POST /auth/login and A3 POST /auth/logout', () => {
  test('returns a JWT with 24h expiry and a safe user object', async () => {
    const u = await registerAndLogin('login');
    const payload = jwt.decode(u.token);
    assert.equal(payload.sub, u.user_id);
    assert.equal(payload.exp - payload.iat, 86400);
    const l = await t.call('POST', '/api/v1/auth/login', { body: { email: u.email, password: u.password } });
    assert.equal(l.body.expires_in, 86400);
    assert.deepEqual(Object.keys(l.body.user).sort(), ['full_name', 'preferred_language', 'role', 'user_id']);
  });
  test('login is case-insensitive on email', async () => {
    const u = await registerAndLogin('case');
    const l = await t.call('POST', '/api/v1/auth/login', { body: { email: u.email.toUpperCase(), password: u.password } });
    assert.equal(l.status, 200);
  });
  test('wrong password and unknown email give the same 401 message (no user enumeration)', async () => {
    const u = await registerAndLogin('enum');
    const wrong = await t.call('POST', '/api/v1/auth/login', { body: { email: u.email, password: 'WrongPass999' } });
    const unknown = await t.call('POST', '/api/v1/auth/login', { body: { email: 'nobody.here@example.com', password: 'WrongPass999' } });
    assert.equal(wrong.status, 401);
    assert.equal(unknown.status, 401);
    assert.equal(wrong.body.error.message, unknown.body.error.message);
  });
  test('SQL-injection style input is treated as plain data', async () => {
    const r = await t.call('POST', '/api/v1/auth/login', { body: { email: "' OR '1'='1", password: "' OR '1'='1" } });
    assert.equal(r.status, 400);              // fails email validation
    const r2 = await t.call('POST', '/api/v1/auth/login', { body: { email: "a'--@example.com", password: "x'; DROP TABLE users;--" } });
    assert.equal(r2.status, 401);             // valid shape, no such user - and the users table still exists
    const { rows } = await t.db.query('SELECT COUNT(*)::int AS n FROM users');
    assert.ok(rows[0].n >= 1);
  });
  test('missing fields return 400', async () => {
    assert.equal((await t.call('POST', '/api/v1/auth/login', { body: { email: 'a@b.com' } })).status, 400);
  });
  test('deactivated account cannot log in (403) even with the right password', async () => {
    const u = await registerAndLogin('deact');
    await t.db.query('UPDATE users SET is_active = false WHERE user_id = $1', [u.user_id]);
    const l = await t.call('POST', '/api/v1/auth/login', { body: { email: u.email, password: u.password } });
    assert.equal(l.status, 403);
    assert.equal(l.body.error.code, 'ACCOUNT_DEACTIVATED');
  });
  test('logout returns 204 with a valid token and 401 without one', async () => {
    const u = await registerAndLogin('out');
    assert.equal((await t.call('POST', '/api/v1/auth/logout', { token: u.token })).status, 204);
    assert.equal((await t.call('POST', '/api/v1/auth/logout')).status, 401);
  });
});

describe('Protected routes (JWT middleware)', () => {
  test('no token -> 401', async () => {
    const r = await t.call('GET', '/api/v1/profile');
    assert.equal(r.status, 401);
    assert.equal(r.body.error.code, 'UNAUTHORIZED');
  });
  test('garbage token -> 401', async () => {
    assert.equal((await t.call('GET', '/api/v1/profile', { token: 'not.a.jwt' })).status, 401);
  });
  test('token signed with the wrong secret -> 401', async () => {
    const u = await registerAndLogin('forge');
    const forged = jwt.sign({ sub: u.user_id, role: 'ADMIN' }, 'some-other-secret-value-1234567890');
    assert.equal((await t.call('GET', '/api/v1/profile', { token: forged })).status, 401);
  });
  test('expired token -> 401 TOKEN_EXPIRED', async () => {
    const u = await registerAndLogin('exp');
    const expired = jwt.sign({ sub: u.user_id, role: 'USER' }, process.env.JWT_SECRET, { expiresIn: -10 });
    const r = await t.call('GET', '/api/v1/profile', { token: expired });
    assert.equal(r.status, 401);
    assert.equal(r.body.error.code, 'TOKEN_EXPIRED');
  });
  test('alg=none token -> 401', async () => {
    const u = await registerAndLogin('none');
    const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const none = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: u.user_id, role: 'ADMIN' })}.`;
    assert.equal((await t.call('GET', '/api/v1/profile', { token: none })).status, 401);
  });
  test('a valid token stops working immediately after the account is deactivated', async () => {
    const u = await registerAndLogin('kill');
    assert.equal((await t.call('GET', '/api/v1/profile', { token: u.token })).status, 200);
    await t.db.query('UPDATE users SET is_active = false WHERE user_id = $1', [u.user_id]);
    const r = await t.call('GET', '/api/v1/profile', { token: u.token });
    assert.equal(r.status, 403);
  });
  test('token for a deleted user -> 401', async () => {
    const u = await registerAndLogin('gone');
    await t.db.query('DELETE FROM users WHERE user_id = $1', [u.user_id]);
    assert.equal((await t.call('GET', '/api/v1/profile', { token: u.token })).status, 401);
  });
});

describe('P1 GET /profile and P2 PUT /profile', () => {
  test('new user gets an empty health profile and no password_hash', async () => {
    const u = await registerAndLogin('p1');
    const r = await t.call('GET', '/api/v1/profile', { token: u.token });
    assert.equal(r.status, 200);
    assert.equal(r.body.user.email, u.email);
    assert.equal(r.body.health_profile.allergies, null);
    assert.equal(JSON.stringify(r.body).includes('password'), false);
  });
  test('PUT saves account + health fields; GET returns them (round trip)', async () => {
    const u = await registerAndLogin('p2');
    const put = await t.call('PUT', '/api/v1/profile', { token: u.token, body: {
      full_name: 'Updated Name', preferred_language: 'bn', date_of_birth: '2000-05-17', gender: 'female',
      allergies: 'Penicillin', existing_conditions: 'Asthma', current_medications: 'Salbutamol inhaler' } });
    assert.equal(put.status, 200);
    const get = await t.call('GET', '/api/v1/profile', { token: u.token });
    assert.equal(get.body.user.full_name, 'Updated Name');
    assert.equal(get.body.user.preferred_language, 'bn');
    assert.equal(get.body.health_profile.date_of_birth, '2000-05-17');
    assert.equal(get.body.health_profile.allergies, 'Penicillin');
  });
  test('partial update changes only the sent fields', async () => {
    const u = await registerAndLogin('part');
    await t.call('PUT', '/api/v1/profile', { token: u.token, body: { allergies: 'Dust', gender: 'male' } });
    await t.call('PUT', '/api/v1/profile', { token: u.token, body: { allergies: 'Pollen' } });
    const g = await t.call('GET', '/api/v1/profile', { token: u.token });
    assert.equal(g.body.health_profile.allergies, 'Pollen');
    assert.equal(g.body.health_profile.gender, 'male');
    const { rows } = await t.db.query('SELECT COUNT(*)::int AS n FROM health_profiles WHERE user_id = $1', [u.user_id]);
    assert.equal(rows[0].n, 1);               // upsert: still exactly one row (1:1 relationship)
  });
  test('empty string clears a field', async () => {
    const u = await registerAndLogin('clr');
    await t.call('PUT', '/api/v1/profile', { token: u.token, body: { allergies: 'Dust' } });
    await t.call('PUT', '/api/v1/profile', { token: u.token, body: { allergies: '' } });
    assert.equal((await t.call('GET', '/api/v1/profile', { token: u.token })).body.health_profile.allergies, null);
  });
  for (const [name, body] of [
    ['empty body', {}],
    ['future date_of_birth', { date_of_birth: '2999-01-01' }],
    ['impossible date 2024-02-31', { date_of_birth: '2024-02-31' }],
    ['wrong date format', { date_of_birth: '17/05/2000' }],
    ['unknown language', { preferred_language: 'fr' }],
    ['unknown gender value', { gender: 'banana' }],
    ['role escalation attempt', { role: 'ADMIN' }],
    ['email change attempt', { email: 'x@example.com' }],
    ['allergies too long', { allergies: 'a'.repeat(2001) }],
  ]) {
    test(`rejects ${name} with 400`, async () => {
      const u = await registerAndLogin('pv');
      const r = await t.call('PUT', '/api/v1/profile', { token: u.token, body });
      assert.equal(r.status, 400);
      assert.equal(r.body.error.code, 'VALIDATION_ERROR');
    });
  }
  test('profile data is isolated per user', async () => {
    const a = await registerAndLogin('isoA');
    const b = await registerAndLogin('isoB');
    await t.call('PUT', '/api/v1/profile', { token: a.token, body: { allergies: 'SECRET-A' } });
    const rb = await t.call('GET', '/api/v1/profile', { token: b.token });
    assert.equal(JSON.stringify(rb.body).includes('SECRET-A'), false);
  });
});

describe('Y1-Y3 history', () => {
  async function addSession(userId, title, withAssessment) {
    const s = await t.db.query("INSERT INTO chat_sessions (user_id, title, language, status) VALUES ($1,$2,'en',$3) RETURNING session_id",
      [userId, title, withAssessment ? 'COMPLETED' : 'OPEN']);
    const id = s.rows[0].session_id;
    await t.db.query("INSERT INTO messages (session_id, sender, content) VALUES ($1,'USER','I have a headache')", [id]);
    if (withAssessment) {
      const a = await t.db.query("INSERT INTO assessments (session_id, urgency_level) VALUES ($1,'SELF_CARE') RETURNING assessment_id", [id]);
      await t.db.query("INSERT INTO assessment_conditions (assessment_id, condition_name, rank_order) VALUES ($1,'Tension headache',1)", [a.rows[0].assessment_id]);
    }
    return id;
  }

  test('lists only my sessions, newest first, with urgency and total', async () => {
    const me = await registerAndLogin('h1');
    const other = await registerAndLogin('h1o');
    await addSession(me.user_id, 'first', true);
    await new Promise((r) => setTimeout(r, 15));
    await addSession(me.user_id, 'second', false);
    await addSession(other.user_id, 'not mine', true);
    const r = await t.call('GET', '/api/v1/history', { token: me.token });
    assert.equal(r.status, 200);
    assert.equal(r.body.total, 2);
    assert.deepEqual(r.body.items.map((i) => i.title), ['second', 'first']);
    assert.equal(r.body.items[1].urgency_level, 'SELF_CARE');
    assert.equal(r.body.items[0].urgency_level, null);
  });
  test('pagination works and invalid page/limit give 400', async () => {
    const me = await registerAndLogin('h2');
    for (let i = 0; i < 3; i++) await addSession(me.user_id, `s${i}`, false);
    const p = await t.call('GET', '/api/v1/history?page=2&limit=2', { token: me.token });
    assert.equal(p.body.items.length, 1);
    assert.equal(p.body.total, 3);
    for (const q of ['page=0', 'limit=0', 'limit=500', 'page=abc']) {
      assert.equal((await t.call('GET', `/api/v1/history?${q}`, { token: me.token })).status, 400, q);
    }
  });
  test('Y2 deletes one session and cascades to messages, assessment and conditions', async () => {
    const me = await registerAndLogin('h3');
    const id = await addSession(me.user_id, 'to delete', true);
    assert.equal((await t.call('DELETE', `/api/v1/history/${id}`, { token: me.token })).status, 204);
    for (const tbl of ['messages', 'assessments']) {
      const { rows } = await t.db.query(`SELECT COUNT(*)::int AS n FROM ${tbl} WHERE session_id = $1`, [id]);
      assert.equal(rows[0].n, 0, `${tbl} should be cascaded`);
    }
    const { rows } = await t.db.query('SELECT COUNT(*)::int AS n FROM assessment_conditions c LEFT JOIN assessments a USING (assessment_id) WHERE a.assessment_id IS NULL');
    assert.equal(rows[0].n, 0);
    assert.equal((await t.call('DELETE', `/api/v1/history/${id}`, { token: me.token })).status, 404);
  });
  test("Y2 cannot delete someone else's session: 404, and it still exists", async () => {
    const a = await registerAndLogin('h4a');
    const b = await registerAndLogin('h4b');
    const id = await addSession(a.user_id, 'private', false);
    assert.equal((await t.call('DELETE', `/api/v1/history/${id}`, { token: b.token })).status, 404);
    const { rows } = await t.db.query('SELECT 1 FROM chat_sessions WHERE session_id = $1', [id]);
    assert.equal(rows.length, 1);
  });
  test('Y2 invalid id format -> 400', async () => {
    const me = await registerAndLogin('h5');
    assert.equal((await t.call('DELETE', '/api/v1/history/not-a-uuid', { token: me.token })).status, 400);
  });
  test('Y3 requires ?confirm=true, then deletes only my sessions', async () => {
    const me = await registerAndLogin('h6');
    const other = await registerAndLogin('h6o');
    await addSession(me.user_id, 'a', false); await addSession(me.user_id, 'b', true);
    const keep = await addSession(other.user_id, 'keep', false);
    assert.equal((await t.call('DELETE', '/api/v1/history', { token: me.token })).status, 400);
    assert.equal((await t.call('DELETE', '/api/v1/history?confirm=yes', { token: me.token })).status, 400);
    assert.equal((await t.call('DELETE', '/api/v1/history?confirm=true', { token: me.token })).status, 204);
    assert.equal((await t.call('GET', '/api/v1/history', { token: me.token })).body.total, 0);
    const { rows } = await t.db.query('SELECT 1 FROM chat_sessions WHERE session_id = $1', [keep]);
    assert.equal(rows.length, 1);
  });
  test('history requires login', async () => {
    assert.equal((await t.call('GET', '/api/v1/history')).status, 401);
  });
});

describe('C1 GET /content', () => {
  test('returns seeded Bangla and English disclaimer without login', async () => {
    const en = await t.call('GET', '/api/v1/content?type=DISCLAIMER&lang=en');
    const bn = await t.call('GET', '/api/v1/content?type=DISCLAIMER&lang=bn');
    assert.equal(en.status, 200);
    assert.match(en.body.body, /does not replace a licensed doctor/);
    assert.equal(bn.status, 200);
    assert.match(bn.body.body, /[\u0980-\u09FF]/);   // contains Bengali characters
  });
  test('safety notice exists', async () => {
    assert.equal((await t.call('GET', '/api/v1/content?type=SAFETY_NOTICE&lang=en')).status, 200);
  });
  test('missing or invalid params -> 400', async () => {
    assert.equal((await t.call('GET', '/api/v1/content')).status, 400);
    assert.equal((await t.call('GET', '/api/v1/content?type=NOPE&lang=en')).status, 400);
    assert.equal((await t.call('GET', '/api/v1/content?type=DISCLAIMER&lang=fr')).status, 400);
  });
  test('valid but not set -> 404', async () => {
    await t.db.query("DELETE FROM system_content WHERE content_type='SAFETY_NOTICE' AND language='bn'");
    assert.equal((await t.call('GET', '/api/v1/content?type=SAFETY_NOTICE&lang=bn')).status, 404);
    await t.db.query(`INSERT INTO system_content (content_type, language, body) VALUES ('SAFETY_NOTICE','bn','বুকে ব্যথা, তীব্র শ্বাসকষ্ট, হঠাৎ দুর্বলতা, প্রচণ্ড রক্তপাত বা অজ্ঞান হয়ে যাওয়ার মতো লক্ষণ থাকলে অপেক্ষা না করে এখনই নিকটস্থ হাসপাতালে যান।') ON CONFLICT DO NOTHING`);
  });
});

describe('Roles and admin endpoints (M2, M3)', () => {
  let admin;
  before(async () => {
    const r = await t.call('POST', '/api/v1/auth/login', { body: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } });
    assert.equal(r.status, 200, 'run `npm run db:seed` first so the admin account exists');
    admin = r.body;
  });
  test('seeded admin logs in with role ADMIN', () => assert.equal(admin.user.role, 'ADMIN'));
  test('USER token on an admin route -> 403 FORBIDDEN', async () => {
    const u = await registerAndLogin('rbac');
    const r = await t.call('GET', '/api/v1/admin/users', { token: u.token });
    assert.equal(r.status, 403);
    assert.equal(r.body.error.code, 'FORBIDDEN');
  });
  test('no token on an admin route -> 401', async () => {
    assert.equal((await t.call('GET', '/api/v1/admin/users')).status, 401);
  });
  test('admin lists users, with search, and sees no health data', async () => {
    const u = await registerAndLogin('adminlist');
    await t.call('PUT', '/api/v1/profile', { token: u.token, body: { allergies: 'HIDDEN-FROM-ADMIN' } });
    const r = await t.call('GET', `/api/v1/admin/users?search=${encodeURIComponent(u.email)}`, { token: admin.token });
    assert.equal(r.status, 200);
    assert.equal(r.body.items.length, 1);
    assert.equal(JSON.stringify(r.body).includes('HIDDEN-FROM-ADMIN'), false);
    assert.equal(JSON.stringify(r.body).includes('password'), false);
  });
  test('search treats % and _ as text, not wildcards', async () => {
    const tagged = newUser('wild');
    tagged.full_name = '100%_Literal Name';
    assert.equal((await t.call('POST', '/api/v1/auth/register', { body: tagged })).status, 201);
    await registerAndLogin('plain');            // a second user WITHOUT % or _ in the name
    const pct = await t.call('GET', '/api/v1/admin/users?search=%25', { token: admin.token });
    assert.equal(pct.status, 200);
    assert.equal(pct.body.items.length, 1, 'only the literal-% user matches, not everyone');
    assert.equal(pct.body.items[0].email, tagged.email);
    const under = await t.call('GET', '/api/v1/admin/users?search=_Literal', { token: admin.token });
    assert.equal(under.body.items.length, 1);
    const wildcardOnly = await t.call('GET', '/api/v1/admin/users?search=%25%25%25', { token: admin.token });
    assert.equal(wildcardOnly.body.items.length, 0, '%%% must not match everything');
  });
  test('admin deactivates and reactivates a user; the user is blocked in between', async () => {
    const u = await registerAndLogin('toggle');
    const off = await t.call('PATCH', `/api/v1/admin/users/${u.user_id}/status`, { token: admin.token, body: { is_active: false } });
    assert.equal(off.status, 200);
    assert.equal(off.body.is_active, false);
    assert.equal((await t.call('GET', '/api/v1/profile', { token: u.token })).status, 403);
    await t.call('PATCH', `/api/v1/admin/users/${u.user_id}/status`, { token: admin.token, body: { is_active: true } });
    assert.equal((await t.call('GET', '/api/v1/profile', { token: u.token })).status, 200);
  });
  test('status endpoint validates input and unknown ids', async () => {
    const bad = await t.call('PATCH', '/api/v1/admin/users/00000000-0000-4000-8000-000000000000/status', { token: admin.token, body: { is_active: 'yes' } });
    assert.equal(bad.status, 400);
    const none = await t.call('PATCH', '/api/v1/admin/users/00000000-0000-4000-8000-000000000000/status', { token: admin.token, body: { is_active: false } });
    assert.equal(none.status, 404);
  });
  test('admin cannot deactivate their own account', async () => {
    const r = await t.call('PATCH', `/api/v1/admin/users/${admin.user.user_id}/status`, { token: admin.token, body: { is_active: false } });
    assert.equal(r.status, 400);
  });
});

describe('Database rules (constraints from the ER diagram)', () => {
  test('feedback allows one rating per user per assessment', async () => {
    const u = await registerAndLogin('fb');
    const s = await t.db.query("INSERT INTO chat_sessions (user_id, title) VALUES ($1,'x') RETURNING session_id", [u.user_id]);
    const a = await t.db.query("INSERT INTO assessments (session_id, urgency_level) VALUES ($1,'SELF_CARE') RETURNING assessment_id", [s.rows[0].session_id]);
    await t.db.query("INSERT INTO feedback (assessment_id, user_id, rating) VALUES ($1,$2,'UP')", [a.rows[0].assessment_id, u.user_id]);
    await assert.rejects(t.db.query("INSERT INTO feedback (assessment_id, user_id, rating) VALUES ($1,$2,'DOWN')", [a.rows[0].assessment_id, u.user_id]), { code: '23505' });
  });
  test('CHECK constraints reject invalid enum values', async () => {
    await assert.rejects(t.db.query("INSERT INTO users (full_name,email,password_hash,role) VALUES ('x','test.chk@example.com','h','SUPERUSER')"), { code: '23514' });
    await assert.rejects(t.db.query("INSERT INTO users (full_name,email,password_hash) VALUES ('x','TEST.UPPER@example.com','h')"), { code: '23514' });
  });
  test('deleting an admin keeps the red-flag rules they created (ON DELETE SET NULL)', async () => {
    const u = await registerAndLogin('setnull');
    const r = await t.db.query("INSERT INTO red_flag_rules (created_by, pattern, language) VALUES ($1,'test-pattern-setnull','en') RETURNING rule_id", [u.user_id]);
    await t.db.query('DELETE FROM users WHERE user_id = $1', [u.user_id]);
    const { rows } = await t.db.query('SELECT created_by FROM red_flag_rules WHERE rule_id = $1', [r.rows[0].rule_id]);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].created_by, null);
    await t.db.query('DELETE FROM red_flag_rules WHERE rule_id = $1', [r.rows[0].rule_id]);
  });
  test('deleting a user cascades to profile, sessions and messages', async () => {
    const u = await registerAndLogin('casc');
    await t.call('PUT', '/api/v1/profile', { token: u.token, body: { allergies: 'x' } });
    const s = await t.db.query("INSERT INTO chat_sessions (user_id) VALUES ($1) RETURNING session_id", [u.user_id]);
    await t.db.query("INSERT INTO messages (session_id, sender, content) VALUES ($1,'USER','hi')", [s.rows[0].session_id]);
    await t.db.query('DELETE FROM users WHERE user_id = $1', [u.user_id]);
    for (const [tbl, col, val] of [['health_profiles', 'user_id', u.user_id], ['chat_sessions', 'user_id', u.user_id], ['messages', 'session_id', s.rows[0].session_id]]) {
      const { rows } = await t.db.query(`SELECT COUNT(*)::int AS n FROM ${tbl} WHERE ${col} = $1`, [val]);
      assert.equal(rows[0].n, 0, tbl);
    }
  });
});
