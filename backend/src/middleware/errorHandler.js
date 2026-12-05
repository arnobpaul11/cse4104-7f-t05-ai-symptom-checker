const AppError = require('../utils/AppError');
const env = require('../config/env');

const notFound = (req, _res, next) =>
  next(new AppError(404, 'NOT_FOUND', `Route not found: ${req.method} ${req.originalUrl}`));

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'Something went wrong on the server.';
  let details;

  if (err instanceof AppError) {
    ({ status, code, message, details } = err);
  } else if (err.type === 'entity.parse.failed') {
    status = 400; code = 'INVALID_JSON'; message = 'Request body is not valid JSON.';
  } else if (err.type === 'entity.too.large') {
    status = 413; code = 'PAYLOAD_TOO_LARGE'; message = 'Request body is too large.';
  } else if (err.code === '23505') {            // unique_violation
    status = 409; code = 'CONFLICT'; message = 'This record already exists.';
  } else if (err.code === '22P02') {            // invalid_text_representation (e.g. bad UUID)
    status = 400; code = 'VALIDATION_ERROR'; message = 'One of the supplied values has an invalid format.';
  } else if (err.code === '23503' || err.code === '23514' || err.code === '23502') { // FK / CHECK / NOT NULL
    status = 400; code = 'VALIDATION_ERROR'; message = 'The data violates a database rule.';
  } else if (['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', '57P01', '53300'].includes(err.code)) {
    status = 503; code = 'DATABASE_UNAVAILABLE'; message = 'The database is temporarily unavailable. Please try again.';
  }

  // Log unexpected errors server-side only; never leak stack traces or SQL to the client.
  if (status >= 500 && env.nodeEnv !== 'test') {
    console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ->`, err);
  }

  const body = { error: { code, message } };
  if (details) body.error.details = details;
  res.status(status).json(body);
};

module.exports = { notFound, errorHandler };
