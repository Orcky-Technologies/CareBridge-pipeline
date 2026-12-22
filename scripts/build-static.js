'use strict';

/*
 * Builds a static copy of the site for GitHub Pages.
 *
 * GitHub Pages only serves static files, so every page is rendered once by the
 * real Express app and saved as HTML. Output goes to _site/<BASE_PATH>/ so the
 * project site works at https://<org>.github.io/<repo>/.
 *
 * Limits of the static copy (it is a demo build):
 *  - Forms that submit to the server (consultation request, admin) are not functional.
 *  - Directory filters and the cost estimator need the server; the static copy shows defaults.
 */

const fs = require('fs');
const path = require('path');
const { createApp } = require('../src/app');
const catalog = require('../src/services/catalog');

// BASE_PATH is the URL prefix used in links (e.g. /CareBridge-pipeline).
// OUT_SUBDIR is the folder inside _site the files are written to. It defaults to
// the BASE_PATH, but an empty value writes to _site itself, which is what a
// GitHub Pages artifact needs.
const BASE = (process.env.BASE_PATH ?? '/CareBridge').replace(/\/$/, '');
const OUT_SUBDIR = process.env.OUT_SUBDIR ?? BASE.replace(/^\//, '');
const SITE = path.join(__dirname, '..', '_site');
const OUT = path.join(SITE, OUT_SUBDIR);

function routes() {
  const list = [
    '/', '/hospitals', '/doctors', '/procedures', '/estimate', '/request',
    '/request/thanks?ref=CB-DEMO', '/how-it-works', '/about', '/faq', '/contact',
    '/privacy', '/terms', '/robots.txt',
  ];
  catalog.listHospitals().forEach((h) => list.push(`/hospitals/${h.slug}`));
  catalog.listDoctors().forEach((d) => list.push(`/doctors/${d.slug}`));
  catalog.listProcedures().forEach((p) => list.push(`/procedures/${p.slug}`));
  return list;
}

// Rewrites root-relative links so they work under the project-site base path.
function rebase(html) {
  return html.replace(/(href|src|action)="\/(?!\/)/g, `$1="${BASE}/`);
}

function outFile(route) {
  const clean = route.split('?')[0];
  if (clean === '/robots.txt') return 'robots.txt';
  if (clean === '/') return 'index.html';
  return path.join(clean.replace(/^\//, ''), 'index.html');
}

async function main() {
  fs.rmSync(SITE, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  // Static assets are copied as-is.
  fs.cpSync(path.join(__dirname, '..', 'public'), OUT, { recursive: true });

  const app = createApp();
  const server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  const origin = `http://127.0.0.1:${server.address().port}`;

  let count = 0;
  try {
    for (const route of routes()) {
      const res = await fetch(origin + route);
      if (!res.ok) throw new Error(`${route} returned ${res.status}`);
      let body = await res.text();
      if (!route.startsWith('/robots')) body = rebase(body);
      const file = path.join(OUT, outFile(route));
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, body);
      count += 1;
    }
  } finally {
    server.close();
  }

  // GitHub Pages serves this for unknown paths.
  const notFound = await fetch(`${origin}/does-not-exist`).catch(() => null);
  if (notFound) fs.writeFileSync(path.join(OUT, '404.html'), rebase(await notFound.text()));

  // Root redirect so the bare domain path lands on the subpath site. Only needed when the
  // files are in a subfolder; otherwise it would overwrite the real home page.
  if (OUT_SUBDIR) {
    fs.writeFileSync(path.join(SITE, 'index.html'),
      `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${BASE}/"><a href="${BASE}/">Continue</a>`);
  }

  console.log(`Static site built: ${count} pages in ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
