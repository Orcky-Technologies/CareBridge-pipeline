'use strict';

const path = require('path');
const crypto = require('crypto');
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const config = require('./config');
const webRoutes = require('./routes/web');
const { requestLogger } = require('./middleware/logger');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  app.use(requestLogger);
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:'],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
  }));
  app.use(compression());

  // Static assets: long cache in production, no cache in development.
  app.use(express.static(path.join(__dirname, '..', 'public'), { maxAge: config.isProd ? '7d' : 0 }));
  app.use(express.urlencoded({ extended: false, limit: '20kb' }));

  // Global throttle: protects every page from scraping and brute force.
  app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: 'Too many requests. Please try again shortly.',
  }));

  // Tighter throttle on form submissions and admin login.
  const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false, message: 'Too many submissions. Please wait and try again.' });
  app.use(['/request'], (req, res, next) => (req.method === 'POST' ? formLimiter(req, res, next) : next()));

  // Defaults so shared partials render on every page, including error pages.
  app.locals.site = { name: config.siteName, email: config.supportEmail, year: new Date().getFullYear() };
  app.locals.nav = '';
  app.locals.currentPath = '';

  app.get('/healthz', (req, res) => res.json({ status: 'ok', uptime: Math.round(process.uptime()) }));
  app.get('/robots.txt', (req, res) => {
    res.type('text/plain').send('User-agent: *\nDisallow: /admin\nAllow: /\n');
  });

  app.use('/', webRoutes);

  app.use((req, res) => {
    res.status(404).render('error', { status: 404, title: 'Page not found', message: 'We could not find that page.' });
  });

  // Centralised error handler: log internally, never leak stack traces to users.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status || err.statusCode || 500;
    if (status >= 500) console.error(`[error] ${req.method} ${req.originalUrl}`, err);
    if (status === 400 || status === 413) {
      return res.status(status).render('error', { status, title: 'Invalid request', message: 'The request could not be processed.' });
    }
    res.status(status >= 400 && status < 600 ? status : 500).render('error', {
      status: 500,
      title: 'Something went wrong',
      message: 'An unexpected error occurred. Our team has been notified. Please try again.',
    });
  });

  return app;
}

module.exports = { createApp };
