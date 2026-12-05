const db = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Y1  GET /history?page=1&limit=20
// Every query is filtered by the authenticated user's id (NFR-10): nobody can list another user's sessions.
exports.list = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const offset = (page - 1) * limit;

  const [items, total] = await Promise.all([
    db.query(
      `SELECT s.session_id, s.title, s.language, s.status, s.started_at, a.urgency_level
       FROM chat_sessions s
       LEFT JOIN assessments a ON a.session_id = s.session_id
       WHERE s.user_id = $1
       ORDER BY s.started_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.user_id, limit, offset]
    ),
    db.query('SELECT COUNT(*)::int AS total FROM chat_sessions WHERE user_id = $1', [req.user.user_id]),
  ]);

  res.json({ items: items.rows, total: total.rows[0].total, page, limit });
});

// Y2  DELETE /history/:id
// A session that exists but belongs to someone else gives the same 404 as one that does not exist.
exports.removeOne = asyncHandler(async (req, res) => {
  const { rowCount } = await db.query('DELETE FROM chat_sessions WHERE session_id = $1 AND user_id = $2', [req.params.id, req.user.user_id]);
  if (rowCount === 0) throw new AppError(404, 'NOT_FOUND', 'Session not found.');
  res.status(204).end();   // messages, assessment, conditions and feedback are removed by ON DELETE CASCADE
});

// Y3  DELETE /history?confirm=true
exports.removeAll = asyncHandler(async (req, res) => {
  await db.query('DELETE FROM chat_sessions WHERE user_id = $1', [req.user.user_id]);
  res.status(204).end();
});
