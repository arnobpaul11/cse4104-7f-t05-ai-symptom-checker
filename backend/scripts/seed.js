// Usage: npm run db:seed   - safe to run repeatedly.
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const env = require('../src/config/env');
const { pool } = require('../src/config/db');

(async () => {
  try {
    await pool.query(fs.readFileSync(path.join(__dirname, '../../database/seed.sql'), 'utf8'));
    console.log('Seeded system_content (4 rows) and starter red_flag_rules.');

    if (env.adminEmail && env.adminPassword) {
      if (env.adminPassword.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters.');
      const hash = await bcrypt.hash(env.adminPassword, env.bcryptRounds);
      const { rowCount } = await pool.query(
        `INSERT INTO users (full_name, email, password_hash, role)
         VALUES ('Administrator', $1, $2, 'ADMIN') ON CONFLICT (email) DO NOTHING`,
        [env.adminEmail.toLowerCase(), hash]
      );
      console.log(rowCount ? `Admin account created: ${env.adminEmail}` : 'Admin account already exists, left unchanged.');
    } else {
      console.log('ADMIN_EMAIL / ADMIN_PASSWORD not set: admin account skipped.');
    }
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
