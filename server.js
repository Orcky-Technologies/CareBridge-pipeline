'use strict';

const { createApp } = require('./src/app');
const config = require('./src/config');

if (config.isProd && !config.adminPassword) {
  console.warn('[warn] ADMIN_PASSWORD is not set: the admin area is disabled.');
}

const app = createApp();
const server = app.listen(config.port, () => {
  console.log(`CareBridge running at http://localhost:${config.port} (${config.env})`);
});

// Graceful shutdown so in-flight requests finish before the process exits.
function shutdown(signal) {
  console.log(`${signal} received, shutting down…`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
