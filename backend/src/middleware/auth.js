const jwt = require('jsonwebtoken');
const env = require('../config/env');
const db = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// 1) Verify the Bearer token, 2) re-load the user so deactivated accounts and role changes take effect immediately.
const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'UNAUTHORIZED', 'Missing or malformed Authorization header. Use: Bearer <token>');
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch (err) {
    const expired = err.name === 'TokenExpiredError';
    throw new AppError(401, expired ? 'TOKEN_EXPIRED' : 'UNAUTHORIZED', expired ? 'Token expired. Please log in again.' : 'Invalid token.');
  }

  const { rows } = await db.query(
    'SELECT user_id, full_name, email, role, preferred_language, is_active FROM users WHERE user_id = $1',
    [payload.sub]
  );
  const user = rows[0];
  if (!user) throw new AppError(401, 'UNAUTHORIZED', 'Account no longer exists.');
  if (!user.is_active) throw new AppError(403, 'ACCOUNT_DEACTIVATED', 'This account has been deactivated.');

  req.user = user;
  next();
});

// requireRole('ADMIN') - must come after authenticate.
const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError(403, 'FORBIDDEN', 'You do not have permission to access this resource.'));
  }
  next();
};

module.exports = { authenticate, requireRole };
