'use strict';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+\d][\d\s\-()]{6,19}$/;

const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, max);

/**
 * Validates a patient inquiry. Returns { values, errors } where errors is a
 * map of field -> message. Never trust client input: everything is length-capped.
 */
function validateInquiry(body, knownProcedures, knownCountries, knownHospitals) {
  const values = {
    name: clean(body.name, 100),
    email: clean(body.email, 160).toLowerCase(),
    phone: clean(body.phone, 25),
    residence: clean(body.residence, 80),
    procedure: clean(body.procedure, 60),
    countryCode: clean(body.countryCode, 2).toUpperCase(),
    hospital: clean(body.hospital, 60),
    timeline: clean(body.timeline, 30),
    message: clean(body.message, 1000),
    consent: body.consent === 'on' || body.consent === true,
  };

  const errors = {};
  if (values.name.length < 2) errors.name = 'Please enter your full name.';
  if (!EMAIL.test(values.email)) errors.email = 'Enter a valid email address.';
  if (values.phone && !PHONE.test(values.phone)) errors.phone = 'Enter a valid phone number, including country code.';
  if (!values.residence) errors.residence = 'Tell us where you live.';
  if (!knownProcedures.includes(values.procedure)) errors.procedure = 'Choose a treatment.';
  if (!knownCountries.includes(values.countryCode)) errors.countryCode = 'Choose a destination country.';
  if (values.hospital && !knownHospitals.includes(values.hospital)) errors.hospital = 'Choose a hospital from the list.';
  if (!values.consent) errors.consent = 'We need your consent to contact you about this request.';
  if (values.message.length > 1000) errors.message = 'Keep the message under 1000 characters.';

  // Honeypot: real users never fill this hidden field. Bots do.
  const isSpam = clean(body.website, 200) !== '';

  return { values, errors, isSpam };
}

module.exports = { validateInquiry };
