'use strict';

const crypto = require('crypto');
const data = require('../data/dataset');

/*
 * Data-access layer. Every page reads through these functions, so swapping the
 * in-memory dummy data for a real database only touches this file.
 */

const countryByCode = Object.fromEntries(data.countries.map((c) => [c.code, c]));
const specialtyBySlug = Object.fromEntries(data.specialties.map((s) => [s.slug, s]));
const procedureBySlug = Object.fromEntries(data.procedures.map((p) => [p.slug, p]));

const roundTo50 = (n) => Math.round(n / 50) * 50;

/** Indicative abroad price for a procedure at a hospital (USD). */
function priceFor(hospital, procedure) {
  const country = countryByCode[hospital.countryCode];
  return roundTo50(procedure.usMedianUSD * country.costFactor * hospital.priceTier);
}

function decorateHospital(h) {
  const country = countryByCode[h.countryCode];
  return {
    ...h,
    slug: h.slug,
    country,
    specialtyNames: h.specialties.map((s) => specialtyBySlug[s].name),
    procedureList: h.procedures.map((slug) => {
      const procedure = procedureBySlug[slug];
      return { ...procedure, priceUSD: priceFor(h, procedure) };
    }),
    doctors: data.doctors.filter((d) => d.hospital === h.slug).map(decorateDoctorLite),
  };
}

function decorateDoctorLite(d) {
  return { ...d, specialtyName: specialtyBySlug[d.specialty].name };
}

function decorateDoctor(d) {
  const hospital = data.hospitals.find((h) => h.slug === d.hospital);
  return {
    ...decorateDoctorLite(d),
    hospital: { slug: hospital.slug, name: hospital.name, city: hospital.city, country: countryByCode[hospital.countryCode] },
  };
}

const norm = (s) => String(s || '').trim().toLowerCase();

function listHospitals({ q = '', country = '', specialty = '', sort = 'rating' } = {}) {
  let items = data.hospitals.map(decorateHospital);
  const term = norm(q);
  if (term) {
    items = items.filter((h) =>
      [h.name, h.city, h.country.name, ...h.specialtyNames].join(' ').toLowerCase().includes(term));
  }
  if (country) items = items.filter((h) => h.countryCode === country);
  if (specialty) items = items.filter((h) => h.specialties.includes(specialty));

  const sorters = {
    rating: (a, b) => b.rating - a.rating,
    price: (a, b) => a.priceTier - b.priceTier,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return items.sort(sorters[sort] || sorters.rating);
}

function getHospital(slug) {
  const h = data.hospitals.find((x) => x.slug === slug);
  return h ? decorateHospital(h) : null;
}

function listDoctors({ q = '', specialty = '' } = {}) {
  let items = data.doctors.map(decorateDoctor);
  const term = norm(q);
  if (term) {
    items = items.filter((d) =>
      [d.name, d.specialtyName, d.hospital.name, d.hospital.city].join(' ').toLowerCase().includes(term));
  }
  if (specialty) items = items.filter((d) => d.specialty === specialty);
  return items.sort((a, b) => b.rating - a.rating);
}

function getDoctor(slug) {
  const d = data.doctors.find((x) => x.slug === slug);
  return d ? decorateDoctor(d) : null;
}

function listProcedures() {
  return data.procedures.map((p) => ({
    ...p,
    specialtyName: specialtyBySlug[p.specialty].name,
    fromPriceUSD: Math.min(...hospitalsFor(p.slug).map((h) => priceFor(h, p))),
    hospitalCount: hospitalsFor(p.slug).length,
  }));
}

function hospitalsFor(procedureSlug) {
  return data.hospitals.filter((h) => h.procedures.includes(procedureSlug));
}

function getProcedure(slug) {
  const p = procedureBySlug[slug];
  if (!p) return null;
  return {
    ...p,
    specialtyName: specialtyBySlug[p.specialty].name,
    hospitals: hospitalsFor(slug)
      .map((h) => ({ ...decorateHospital(h), priceUSD: priceFor(h, p) }))
      .sort((a, b) => a.priceUSD - b.priceUSD),
  };
}

/**
 * Cost estimate: treatment abroad vs. a typical US price, plus travel.
 * Returns a transparent breakdown so the UI can show every line item.
 */
function estimate({ procedureSlug, countryCode, companion = false, extraNights = 0 }) {
  const procedure = procedureBySlug[procedureSlug];
  const country = countryByCode[countryCode];
  if (!procedure || !country) return null;

  const cheapest = hospitalsFor(procedureSlug)
    .filter((h) => h.countryCode === countryCode)
    .map((h) => priceFor(h, procedure));
  const treatment = cheapest.length
    ? Math.min(...cheapest)
    : roundTo50(procedure.usMedianUSD * country.costFactor);

  const travelers = companion ? 2 : 1;
  const nights = procedure.stayDays + 2 + Math.max(0, Number(extraNights) || 0);
  const flights = country.flightUSD * travelers;
  const accommodation = country.hotelUSDPerNight * nights * travelers;
  const coordinationFee = 0; // patients never pay CareBridge; shown for transparency
  const total = treatment + flights + accommodation + coordinationFee;

  return {
    procedure,
    country,
    travelers,
    nights,
    lines: [
      { label: 'Treatment (indicative)', amount: treatment },
      { label: `Return flights × ${travelers}`, amount: flights },
      { label: `Accommodation · ${nights} nights`, amount: accommodation },
      { label: 'CareBridge coordination', amount: coordinationFee, note: 'Free for patients' },
    ],
    total,
    homeReferenceUSD: procedure.usMedianUSD,
    savingsUSD: Math.max(0, procedure.usMedianUSD - total),
    savingsPct: Math.max(0, Math.round((1 - total / procedure.usMedianUSD) * 100)),
  };
}

// ---- Inquiries (patient requests) -----------------------------------------
// In-memory store for the demo. Replace with a database table in production.
const inquiries = [];

function createInquiry(input) {
  const ref = 'CB-' + crypto.randomBytes(3).toString('hex').toUpperCase();
  const record = { ref, createdAt: new Date().toISOString(), status: 'new', ...input };
  inquiries.unshift(record);
  return record;
}

function listInquiries() {
  return inquiries;
}

function getInquiry(ref) {
  return inquiries.find((i) => i.ref === ref) || null;
}

module.exports = {
  countries: data.countries,
  specialties: data.specialties,
  testimonials: data.testimonials,
  faqs: data.faqs,
  countryByCode,
  procedureBySlug,
  priceFor,
  listHospitals,
  getHospital,
  listDoctors,
  getDoctor,
  listProcedures,
  getProcedure,
  estimate,
  createInquiry,
  listInquiries,
  getInquiry,
  stats: () => ({
    hospitals: data.hospitals.length,
    doctors: data.doctors.length,
    countries: data.countries.length,
    procedures: data.procedures.length,
  }),
};
