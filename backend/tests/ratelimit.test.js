const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, newUser } = require('./helpers');

let t;
before(async () => { t = await start({ LOGIN_RATE_LIMIT_MAX: '3' }); });
after(async () => { await t.db.query("DELETE FROM users WHERE email LIKE 'test.%@example.com'"); await t.stop(); });

test('login is limited: the 4th attempt within the window returns 429', async () => {
  const u = newUser('rl');
  await t.call('POST', '/api/v1/auth/register', { body: u });
  const codes = [];
  for (let i = 0; i < 5; i++) {
    codes.push((await t.call('POST', '/api/v1/auth/login', { body: { email: u.email, password: 'WrongPass999' } })).status);
  }
  assert.deepEqual(codes, [401, 401, 401, 429, 429]);
  const r = await t.call('POST', '/api/v1/auth/login', { body: { email: u.email, password: u.password } });
  assert.equal(r.status, 429);
  assert.equal(r.body.error.code, 'RATE_LIMITED');
});
