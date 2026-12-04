const db = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// M2  GET /admin/users?search=&page=
// Account data only: never joins health_profiles, chat_sessions or messages (FR-32).
exports.listUsers = asyncHandler(async (req, res) => {
  const { search, page, limit } = req.query;
  const like = `%${search.replace(/[\\%_]/g, '\\$&')}%`;   // escape LIKE wildcards typed by the admin
  const offset = (page - 1) * limit;

  const [items, total] = await Promise.all([
    db.query(
      `SELECT user_id, full_name, email, role, is_active, created_at
       FROM users
       WHERE full_name ILIKE $1 OR email ILIKE $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [like, limit, offset]
    ),
    db.query('SELECT COUNT(*)::int AS total FROM users WHERE full_name ILIKE $1 OR email ILIKE $1', [like]),
  ]);
  res.json({ items: items.rows, total: total.rows[0].total, page, limit });
});

// M3  PATCH /admin/users/:id/status
exports.setStatus = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.user_id && req.body.is_active === false) {
    throw new AppError(400, 'VALIDATION_ERROR', 'You cannot deactivate your own admin account.');
  }
  const { rows } = await db.query(
    'UPDATE users SET is_active = $1 WHERE user_id = $2 RETURNING user_id, is_active',
    [req.body.is_active, req.params.id]
  );
  if (!rows[0]) throw new AppError(404, 'NOT_FOUND', 'User not found.');
  res.json(rows[0]);
});
