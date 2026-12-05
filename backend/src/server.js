const env = require('./config/env');
const { pool } = require('./config/db');
const app = require('./app');

const server = app.listen(env.port, () => {
  console.log(`AI Symptom Checker API running on port ${env.port} (${env.nodeEnv})`);
  console.log(`Health check: http://localhost:${env.port}/health`);
});

// Programming errors outside a request: log and exit so the host restarts a clean process.
process.on('unhandledRejection', (reason) => { console.error('Unhandled rejection:', reason); });
process.on('uncaughtException', (err) => { console.error('Uncaught exception:', err); process.exit(1); });

// Graceful shutdown (Render sends SIGTERM on deploy).
const shutdown = (signal) => {
  console.log(`${signal} received, shutting down...`);
  server.close(() => pool.end().then(() => process.exit(0)));
  setTimeout(() => process.exit(1), 10000).unref();
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
