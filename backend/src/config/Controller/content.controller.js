const db = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// C1  GET /content?type=DISCLAIMER&lang=bn   (public: shown before login too)
exports.get = asyncHandler(async (req, res) => {
  const { type, lang } = req.query;
  const { rows } = await db.query(
    'SELECT content_type, language, body FROM system_content WHERE content_type = $1 AND language = $2',
    [type, lang]
  );
  if (!rows[0]) throw new AppError(404, 'NOT_FOUND', 'This content has not been set yet.');
  res.json(rows[0]);
});
