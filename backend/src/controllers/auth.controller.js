const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const db = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// A real bcrypt hash of a random string. Compared when the email is unknown so that
// "unknown email" and "wrong password" take the same time (prevents user enumeration by timing).
const DUMMY_HASH = bcrypt.hashSync('timing-equalizer-not-a-real-password', env.bcryptRounds);

const signToken = (user) =>
  jwt.sign({ sub: user.user_id, role: user.role }, env.jwtSecret, { algorithm: 'HS256', expiresIn: env.jwtExpiresIn });

// Convert "24h" / "30m" / "3600" to seconds for the expires_in field.
const toSeconds = (v) => {
  const m = /^(\d+)\s*([smhd]?)$/.exec(String(v));
  if (!m) return 86400;
  const n = parseInt(m[1], 10);
  return n * ({ s: 1, m: 60, h: 3600, d: 86400, '': 1 }[m[2]]);
};

// A1  POST /auth/register
exports.register = asyncHandler(async (req, res) => {
  const { full_name, email, password } = req.body;

  const password_hash = await bcrypt.hash(password, env.bcryptRounds);
  // Role is never taken from the request: every self-registered account is a USER.
  // A duplicate email raises PostgreSQL 23505, which the error handler turns into 409.
  let rows;
  try {
    ({ rows } = await db.query(
      `INSERT INTO users (full_name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING user_id, full_name, email, role`,
      [full_name, email, password_hash]
    ));
  } catch (err) {
    if (err.code === '23505') throw new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists.');
    throw err;
  }
  res.status(201).json(rows[0]);
});

// A2  POST /auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { rows } = await db.query(
    'SELECT user_id, full_name, email, password_hash, role, preferred_language, is_active FROM users WHERE email = $1',
    [email]
  );
  const user = rows[0];

  const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !ok) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  // Checked only AFTER the password is correct, so we do not reveal which emails exist.
  if (!user.is_active) throw new AppError(403, 'ACCOUNT_DEACTIVATED', 'This account has been deactivated.');

  res.json({
    token: signToken(user),
    expires_in: toSeconds(env.jwtExpiresIn),
    user: { user_id: user.user_id, full_name: user.full_name, role: user.role, preferred_language: user.preferred_language },
  });
});

// A3  POST /auth/logout
// JWT is stateless (NFR-24): the server has nothing to destroy, the client deletes the token.
exports.logout = (_req, res) => res.status(204).end();
