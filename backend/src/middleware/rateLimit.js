const rateLimit = require('express-rate-limit');
const env = require('../config/env');

const handler = (_req, res) =>
  res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again later.' } });

const base = { standardHeaders: 'draft-7', legacyHeaders: false, handler };

// Login brute-force protection: 10 attempts / 15 minutes / IP (design doc 6.5).
const loginLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: env.loginRateLimitMax });

// Register is limited too, to slow down account-creation spam.
const registerLimiter = rateLimit({ ...base, windowMs: 60 * 60 * 1000, limit: Math.max(env.loginRateLimitMax * 2, 20) });

// General safety net for every endpoint.
const apiLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: env.apiRateLimitMax });

module.exports = { loginLimiter, registerLimiter, apiLimiter };
