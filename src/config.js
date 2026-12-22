'use strict';

const env = process.env.NODE_ENV || 'development';

module.exports = {
  env,
  isProd: env === 'production',
  port: Number(process.env.PORT) || 3000,
  siteName: 'CareBridge',
  supportEmail: process.env.SUPPORT_EMAIL || 'hello@carebridge.example',
  // Admin area is disabled unless a strong password is configured.
  adminPassword: process.env.ADMIN_PASSWORD || '',
  // Set to 1 when running behind one reverse proxy (nginx, load balancer).
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
};
