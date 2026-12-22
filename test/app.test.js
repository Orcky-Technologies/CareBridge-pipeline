'use strict';

// Must be set before the app loads, because config is read at require time.
process.env.ADMIN_PASSWORD = 'test-password-123';
process.env.QUIET_LOGS = '1';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');
const catalog = require('../src/services/catalog');
const { validateInquiry } = require('../src/services/validate');

let server;
let base;

before(async () => {
  const app = createApp();
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((r) => server.close(r)));

const get = (path, opts = {}) => fetch(base + path, { redirect: 'manual', ...opts });

test('public pages return 200 and render the layout', async () => {
  for (const path of ['/', '/hospitals', '/doctors', '/procedures', '/estimate', '/request', '/how-it-works', '/about', '/faq', '/contact', '/privacy', '/terms']) {
    const res = await get(path);
    assert.equal(res.status, 200, `${path} should be 200`);
    const html = await res.text();
    assert.match(html, /<header class="site-header">/, `${path} should include header`);
    assert.match(html, /<footer class="site-footer">/, `${path} should include footer`);
  }
});

test('detail pages resolve for every seeded record', async () => {
  for (const h of catalog.listHospitals()) assert.equal((await get(`/hospitals/${h.slug}`)).status, 200, h.slug);
  for (const d of catalog.listDoctors()) assert.equal((await get(`/doctors/${d.slug}`)).status, 200, d.slug);
  for (const p of catalog.listProcedures()) assert.equal((await get(`/procedures/${p.slug}`)).status, 200, p.slug);
});

test('unknown routes return a branded 404', async () => {
  const res = await get('/does-not-exist');
  assert.equal(res.status, 404);
  assert.match(await res.text(), /Page not found/);
});

test('hospital search and filters narrow results', async () => {
  const all = catalog.listHospitals();
  const thai = catalog.listHospitals({ country: 'TH' });
  assert.ok(thai.length > 0 && thai.length < all.length);
  assert.ok(thai.every((h) => h.countryCode === 'TH'));
  assert.equal(catalog.listHospitals({ q: 'zzzz-no-match' }).length, 0);
});

test('invalid filter values are ignored rather than trusted', async () => {
  const res = await get('/hospitals?country=<script>&sort=evil&specialty=nope');
  assert.equal(res.status, 200);
  assert.doesNotMatch(await res.text(), /<script>/);
});

test('cost estimate totals equal the sum of their lines', () => {
  const e = catalog.estimate({ procedureSlug: 'knee-replacement', countryCode: 'IN', companion: true, extraNights: 2 });
  const sum = e.lines.reduce((s, l) => s + l.amount, 0);
  assert.equal(e.total, sum);
  assert.ok(e.savingsUSD > 0, 'should show a saving vs US price');
});

test('prices scale with country cost factor', () => {
  const india = catalog.estimate({ procedureSlug: 'hair-transplant', countryCode: 'IN' });
  const germany = catalog.estimate({ procedureSlug: 'hair-transplant', countryCode: 'DE' });
  assert.ok(india.lines[0].amount < germany.lines[0].amount);
});

test('inquiry validation rejects bad input and accepts good input', () => {
  const procs = catalog.listProcedures().map((p) => p.slug);
  const countries = catalog.countries.map((c) => c.code);
  const hospitals = catalog.listHospitals().map((h) => h.slug);
  const bad = validateInquiry({ name: 'A', email: 'nope', procedure: 'x', countryCode: 'ZZ' }, procs, countries, hospitals);
  assert.ok(bad.errors.name && bad.errors.email && bad.errors.procedure && bad.errors.countryCode && bad.errors.consent);

  const good = validateInquiry({
    name: 'Jane Doe', email: 'jane@example.com', residence: 'USA', procedure: 'lasik',
    countryCode: 'SG', consent: 'on',
  }, procs, countries, hospitals);
  assert.deepEqual(good.errors, {});
  assert.equal(good.isSpam, false);
});

test('honeypot submissions are flagged as spam', () => {
  const r = validateInquiry({ website: 'http://spam.example' }, [], [], []);
  assert.equal(r.isSpam, true);
});

test('posting a valid request stores it and redirects to a reference page', async () => {
  const body = new URLSearchParams({
    name: 'Test Patient', email: 'patient@example.com', residence: 'Canada',
    procedure: 'dental-implants', countryCode: 'TR', consent: 'on',
  });
  const res = await get('/request', { method: 'POST', body, headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  assert.equal(res.status, 303);
  const location = res.headers.get('location');
  assert.match(location, /\/request\/thanks\?ref=CB-[0-9A-F]{6}/);
  assert.ok(catalog.listInquiries().some((i) => i.email === 'patient@example.com'));
});

test('invalid request re-renders the form with errors (422)', async () => {
  const body = new URLSearchParams({ name: '', email: 'bad' });
  const res = await get('/request', { method: 'POST', body, headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  assert.equal(res.status, 422);
  assert.match(await res.text(), /Please fix the highlighted fields/);
});

test('admin is protected: no password gives 401, correct password gives 200', async () => {
  const denied = await get('/admin');
  assert.equal(denied.status, 401);
  const auth = 'Basic ' + Buffer.from('admin:test-password-123').toString('base64');
  const ok = await get('/admin', { headers: { authorization: auth } });
  assert.equal(ok.status, 200);
  const wrong = 'Basic ' + Buffer.from('admin:wrong').toString('base64');
  assert.equal((await get('/admin', { headers: { authorization: wrong } })).status, 401);
});

test('security headers are present', async () => {
  const res = await get('/');
  assert.ok(res.headers.get('content-security-policy'));
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.equal(res.headers.get('x-frame-options'), 'SAMEORIGIN');
});

test('health endpoint reports ok', async () => {
  const body = await (await get('/healthz')).json();
  assert.equal(body.status, 'ok');
});
