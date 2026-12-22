'use strict';

const express = require('express');
const crypto = require('crypto');
const catalog = require('../services/catalog');
const { validateInquiry } = require('../services/validate');
const config = require('../config');

const router = express.Router();

const SORTS = ['rating', 'price', 'name'];
const pick = (value, allowed, fallback = '') => (allowed.includes(value) ? value : fallback);
const str = (v) => (typeof v === 'string' ? v : '');

/** Middleware that marks which navigation item is active for this page. */
function page(view, nav) {
  return (req, res, next) => {
    res.locals.nav = nav;
    res.locals.currentPath = req.path;
    next();
  };
}

router.get('/', page('index', 'home'), (req, res) => {
  const chennai = catalog.getHospital('lotus-meridian');
  const kneeAtChennai = chennai.procedureList.find((p) => p.slug === 'knee-replacement');
  res.render('index', {
    title: 'Treatment abroad, coordinated end to end',
    heroPriceUSD: kneeAtChennai ? kneeAtChennai.priceUSD : 0,
    stats: catalog.stats(),
    featuredHospitals: catalog.listHospitals({ sort: 'rating' }).slice(0, 3),
    procedures: catalog.listProcedures().slice(0, 4),
    testimonials: catalog.testimonials,
    countries: catalog.countries,
  });
});

router.get('/hospitals', page('hospitals', 'hospitals'), (req, res) => {
  const filters = {
    q: str(req.query.q).slice(0, 80),
    country: catalog.countryByCode[str(req.query.country)] ? str(req.query.country) : '',
    specialty: catalog.specialties.some((s) => s.slug === str(req.query.specialty)) ? str(req.query.specialty) : '',
    sort: pick(str(req.query.sort), SORTS, 'rating'),
  };
  res.render('hospitals', {
    title: 'Accredited hospitals',
    filters,
    hospitals: catalog.listHospitals(filters),
    countries: catalog.countries,
    specialties: catalog.specialties,
  });
});

router.get('/hospitals/:slug', page('hospital', 'hospitals'), (req, res, next) => {
  const hospital = catalog.getHospital(req.params.slug);
  if (!hospital) return next();
  res.render('hospital', { title: hospital.name, hospital });
});

router.get('/doctors', page('doctors', 'doctors'), (req, res) => {
  const filters = {
    q: str(req.query.q).slice(0, 80),
    specialty: catalog.specialties.some((s) => s.slug === str(req.query.specialty)) ? str(req.query.specialty) : '',
  };
  res.render('doctors', {
    title: 'Find a doctor',
    filters,
    doctors: catalog.listDoctors(filters),
    specialties: catalog.specialties,
  });
});

router.get('/doctors/:slug', page('doctor', 'doctors'), (req, res, next) => {
  const doctor = catalog.getDoctor(req.params.slug);
  if (!doctor) return next();
  res.render('doctor', { title: doctor.name, doctor });
});

router.get('/procedures', page('procedures', 'procedures'), (req, res) => {
  res.render('procedures', { title: 'Treatments', procedures: catalog.listProcedures() });
});

router.get('/procedures/:slug', page('procedure', 'procedures'), (req, res, next) => {
  const procedure = catalog.getProcedure(req.params.slug);
  if (!procedure) return next();
  res.render('procedure', { title: procedure.name, procedure });
});

router.get('/estimate', page('estimate', 'estimate'), (req, res) => {
  const procedureSlug = catalog.procedureBySlug[str(req.query.procedure)] ? str(req.query.procedure) : 'knee-replacement';
  const countryCode = catalog.countryByCode[str(req.query.country)] ? str(req.query.country) : 'IN';
  const result = catalog.estimate({
    procedureSlug,
    countryCode,
    companion: req.query.companion === '1',
    extraNights: Math.min(30, Math.max(0, parseInt(req.query.nights, 10) || 0)),
  });
  res.render('estimate', {
    title: 'Cost estimator',
    result,
    procedures: catalog.listProcedures(),
    countries: catalog.countries,
    form: { procedure: procedureSlug, country: countryCode, companion: req.query.companion === '1', nights: parseInt(req.query.nights, 10) || 0 },
  });
});

// ---- Patient request (inquiry) ---------------------------------------------

const knownProcedures = () => catalog.listProcedures().map((p) => p.slug);
const knownCountries = () => catalog.countries.map((c) => c.code);
const knownHospitals = () => catalog.listHospitals().map((h) => h.slug);

function renderRequest(res, { values = {}, errors = {}, status = 200 }) {
  res.status(status).render('request', {
    title: 'Request a consultation',
    values,
    errors,
    procedures: catalog.listProcedures(),
    countries: catalog.countries,
    hospitals: catalog.listHospitals(),
  });
}

router.get('/request', page('request', 'request'), (req, res) => {
  renderRequest(res, {
    values: {
      procedure: str(req.query.procedure),
      hospital: str(req.query.hospital),
      countryCode: str(req.query.country),
    },
  });
});

router.post('/request', page('request', 'request'), (req, res) => {
  const { values, errors, isSpam } = validateInquiry(
    req.body,
    knownProcedures(),
    knownCountries(),
    knownHospitals(),
  );

  if (isSpam) {
    // Pretend success for bots so they do not learn to adjust.
    return res.redirect(303, '/request/thanks?ref=CB-000000');
  }
  if (Object.keys(errors).length) {
    return renderRequest(res, { values, errors, status: 422 });
  }

  const record = catalog.createInquiry({
    ...values,
    // Keep only what we need: no IP addresses or user agents are stored.
    userToken: crypto.createHash('sha256').update(values.email).digest('hex').slice(0, 12),
  });
  res.redirect(303, `/request/thanks?ref=${encodeURIComponent(record.ref)}`);
});

router.get('/request/thanks', page('request', 'request'), (req, res) => {
  const ref = str(req.query.ref).slice(0, 20);
  res.render('thanks', { title: 'Request received', ref });
});

// ---- Content pages -----------------------------------------------------------

router.get('/how-it-works', page('how', 'how'), (req, res) => {
  res.render('how-it-works', { title: 'How it works' });
});
router.get('/about', page('about', 'about'), (req, res) => {
  res.render('about', { title: 'About' });
});
router.get('/faq', page('faq', 'faq'), (req, res) => {
  res.render('faq', { title: 'FAQ', faqs: catalog.faqs });
});
router.get('/contact', page('contact', 'contact'), (req, res) => {
  res.render('contact', { title: 'Contact' });
});
router.get('/privacy', page('privacy', ''), (req, res) => {
  res.render('privacy', { title: 'Privacy policy' });
});
router.get('/terms', page('terms', ''), (req, res) => {
  res.render('terms', { title: 'Terms of use' });
});

// ---- Admin (HTTP Basic auth, disabled unless ADMIN_PASSWORD is set) ----------

function requireAdmin(req, res, next) {
  if (!config.adminPassword) {
    return res.status(503).render('error', { status: 503, title: 'Admin disabled', message: 'Set ADMIN_PASSWORD to enable the admin area.' });
  }
  const header = req.headers.authorization || '';
  const [scheme, encoded] = header.split(' ');
  const given = scheme === 'Basic' && encoded ? Buffer.from(encoded, 'base64').toString() : '';
  const password = given.slice(given.indexOf(':') + 1);
  const a = Buffer.from(password);
  const b = Buffer.from(config.adminPassword);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!ok) {
    res.set('WWW-Authenticate', 'Basic realm="CareBridge admin", charset="UTF-8"');
    return res.status(401).render('error', { status: 401, title: 'Sign in required', message: 'Admin access requires a valid password.' });
  }
  next();
}

router.get('/admin', requireAdmin, page('admin', 'admin'), (req, res) => {
  const items = catalog.listInquiries();
  res.render('admin', {
    title: 'Admin · Requests',
    items,
    counts: {
      total: items.length,
      new: items.filter((i) => i.status === 'new').length,
    },
  });
});

module.exports = router;
