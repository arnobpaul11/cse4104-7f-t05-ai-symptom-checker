const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

const PROFILE_FIELDS = ['date_of_birth', 'gender', 'allergies', 'existing_conditions', 'current_medications'];

async function loadProfile(client, userId) {
  const u = await client.query(
    'SELECT user_id, full_name, email, role, preferred_language, created_at FROM users WHERE user_id = $1',
    [userId]
  );
  const p = await client.query(
    `SELECT to_char(date_of_birth, 'YYYY-MM-DD') AS date_of_birth, gender, allergies, existing_conditions, current_medications, updated_at
     FROM health_profiles WHERE user_id = $1`,
    [userId]
  );
  // A user who never saved a profile still gets a consistent shape (all nulls).
  const empty = { date_of_birth: null, gender: null, allergies: null, existing_conditions: null, current_medications: null, updated_at: null };
  return { user: u.rows[0], health_profile: p.rows[0] || empty };
}

// P1  GET /profile
exports.getProfile = asyncHandler(async (req, res) => {
  res.json(await loadProfile(db, req.user.user_id));
});

// P2  PUT /profile   (partial update: only the fields that were sent change)
exports.updateProfile = asyncHandler(async (req, res) => {
  const userId = req.user.user_id;
  const body = req.body;

  const result = await db.withTransaction(async (client) => {
    // 1) account fields
    const sets = [];
    const vals = [];
    for (const f of ['full_name', 'preferred_language']) {
      if (body[f] !== undefined) { vals.push(body[f]); sets.push(`${f} = $${vals.length}`); }
    }
    if (sets.length) {
      vals.push(userId);
      await client.query(`UPDATE users SET ${sets.join(', ')} WHERE user_id = $${vals.length}`, vals);
    }

    // 2) health profile fields (upsert: first save creates the row, later saves update it)
    const sent = PROFILE_FIELDS.filter((f) => body[f] !== undefined);
    if (sent.length) {
      // Empty strings clear a field; they are stored as NULL.
      const values = sent.map((f) => (body[f] === '' ? null : body[f]));
      const cols = sent.join(', ');
      const placeholders = sent.map((_, i) => `$${i + 2}`).join(', ');
      const updates = sent.map((f) => `${f} = EXCLUDED.${f}`).join(', ');
      await client.query(
        `INSERT INTO health_profiles (user_id, ${cols}) VALUES ($1, ${placeholders})
         ON CONFLICT (user_id) DO UPDATE SET ${updates}, updated_at = now()`,
        [userId, ...values]
      );
    }
    return loadProfile(client, userId);
  });

  res.json(result);
});
