// Usage: npm run db:migrate          -> create tables if they do not exist
//        node scripts/migrate.js --reset -> DROP everything first (development only!)
const fs = require('fs');
const path = require('path');
const env = require('../src/config/env');
const { pool } = require('../src/config/db');

(async () => {
  const reset = process.argv.includes('--reset');
  if (reset && env.nodeEnv === 'production') {
    console.error('Refusing to --reset in production.');
    process.exit(1);
  }
  try {
    if (reset) {
      await pool.query(`DROP TABLE IF EXISTS feedback, assessment_conditions, assessments, messages,
        chat_sessions, health_profiles, red_flag_rules, system_content, users CASCADE`);
      console.log('Dropped existing tables.');
    }
    const sql = fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8');
    await pool.query(sql);
    console.log('Schema applied: 9 tables ready.');
  } catch (err) {
    console.error('Migration failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
