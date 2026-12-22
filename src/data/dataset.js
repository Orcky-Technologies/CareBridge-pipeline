'use strict';

/*
 * DUMMY DATA — every hospital, doctor, patient quote and price below is
 * fictional and exists only to demo the product. Replace with a database
 * (see README "Going to production") before using with real people.
 */

const countries = [
  { code: 'IN', name: 'India', city: 'Chennai', costFactor: 0.15, flightUSD: 900, hotelUSDPerNight: 60, currency: 'USD' },
  { code: 'TR', name: 'Turkey', city: 'Istanbul', costFactor: 0.3, flightUSD: 700, hotelUSDPerNight: 90, currency: 'USD' },
  { code: 'TH', name: 'Thailand', city: 'Bangkok', costFactor: 0.3, flightUSD: 1000, hotelUSDPerNight: 85, currency: 'USD' },
  { code: 'MX', name: 'Mexico', city: 'Guadalajara', costFactor: 0.35, flightUSD: 450, hotelUSDPerNight: 95, currency: 'USD' },
  { code: 'SG', name: 'Singapore', city: 'Singapore', costFactor: 0.5, flightUSD: 1100, hotelUSDPerNight: 180, currency: 'USD' },
  { code: 'AE', name: 'UAE', city: 'Dubai', costFactor: 0.5, flightUSD: 800, hotelUSDPerNight: 170, currency: 'USD' },
  { code: 'DE', name: 'Germany', city: 'Munich', costFactor: 0.6, flightUSD: 650, hotelUSDPerNight: 160, currency: 'USD' },
];

const specialties = [
  { slug: 'dental', name: 'Dental' },
  { slug: 'orthopedics', name: 'Orthopedics' },
  { slug: 'cardiology', name: 'Cardiology' },
  { slug: 'bariatric', name: 'Bariatric surgery' },
  { slug: 'plastic-surgery', name: 'Plastic surgery' },
  { slug: 'fertility', name: 'Fertility' },
  { slug: 'ophthalmology', name: 'Eye care' },
  { slug: 'hair-restoration', name: 'Hair restoration' },
];

// usMedianUSD: rough reference price in the United States (dummy reference).
// stayDays: typical length of stay abroad including recovery.
const procedures = [
  { slug: 'dental-implants', name: 'Dental implants', specialty: 'dental', usMedianUSD: 4500, stayDays: 7, summary: 'Titanium implant with crown, per tooth.', recovery: 'Soft diet for 1 week; final crown after 3–4 months.' },
  { slug: 'knee-replacement', name: 'Total knee replacement', specialty: 'orthopedics', usMedianUSD: 40000, stayDays: 14, summary: 'Full knee joint replacement with modern implants.', recovery: 'Walking with support on day 1; physiotherapy for 4–6 weeks.' },
  { slug: 'hair-transplant', name: 'Hair transplant (FUE)', specialty: 'hair-restoration', usMedianUSD: 8000, stayDays: 3, summary: 'Follicular unit extraction for density restoration.', recovery: 'Light activity after 2 days; results visible in 9–12 months.' },
  { slug: 'sleeve-gastrectomy', name: 'Sleeve gastrectomy', specialty: 'bariatric', usMedianUSD: 25000, stayDays: 6, summary: 'Laparoscopic weight-loss surgery.', recovery: 'Liquid diet for 2 weeks; most patients return to work in 2–3 weeks.' },
  { slug: 'bypass-surgery', name: 'Coronary artery bypass (CABG)', specialty: 'cardiology', usMedianUSD: 75000, stayDays: 14, summary: 'Coronary bypass grafting for blocked arteries.', recovery: 'Cardiac rehab for 6–8 weeks after discharge.' },
  { slug: 'ivf-cycle', name: 'IVF cycle', specialty: 'fertility', usMedianUSD: 15000, stayDays: 18, summary: 'One full in-vitro fertilisation treatment cycle.', recovery: 'Two monitoring visits and one embryo transfer.' },
  { slug: 'lasik', name: 'LASIK (both eyes)', specialty: 'ophthalmology', usMedianUSD: 4500, stayDays: 3, summary: 'Laser vision correction.', recovery: 'Vision improves within 24–48 hours.' },
  { slug: 'rhinoplasty', name: 'Rhinoplasty', specialty: 'plastic-surgery', usMedianUSD: 7000, stayDays: 7, summary: 'Cosmetic or functional nose reshaping.', recovery: 'Splint removed after 1 week; final shape in 12 months.' },
];

const hospitals = [
  { slug: 'lotus-meridian', name: 'Lotus Meridian Hospital', countryCode: 'IN', city: 'Chennai', beds: 620, rating: 4.8, reviewCount: 1240, intlPatientsPerYear: 9500, accreditations: ['JCI', 'NABH'], languages: ['English', 'Arabic', 'French'], specialties: ['orthopedics', 'cardiology', 'dental', 'fertility'], procedures: ['dental-implants', 'knee-replacement', 'bypass-surgery', 'ivf-cycle'], priceTier: 0.95, airportTransferMinutes: 30, description: 'A multi-specialty tertiary hospital with a dedicated international patient desk, 24/7 interpreters and same-day consultation for most departments.', image: 'LM' },
  { slug: 'bosphorus-health', name: 'Bosphorus Health Center', countryCode: 'TR', city: 'Istanbul', beds: 410, rating: 4.7, reviewCount: 860, intlPatientsPerYear: 6200, accreditations: ['JCI'], languages: ['English', 'German', 'Russian'], specialties: ['dental', 'hair-restoration', 'bariatric', 'plastic-surgery'], procedures: ['dental-implants', 'hair-transplant', 'sleeve-gastrectomy', 'rhinoplasty'], priceTier: 1.0, airportTransferMinutes: 45, description: 'Known for aesthetic and dental care, with on-site hotel partners and a concierge team for transfers and translation.', image: 'BH' },
  { slug: 'siam-crest', name: 'Siam Crest Hospital', countryCode: 'TH', city: 'Bangkok', beds: 780, rating: 4.9, reviewCount: 2100, intlPatientsPerYear: 14000, accreditations: ['JCI', 'ISO 9001'], languages: ['English', 'Japanese', 'Chinese'], specialties: ['cardiology', 'orthopedics', 'plastic-surgery', 'ophthalmology'], procedures: ['bypass-surgery', 'knee-replacement', 'rhinoplasty', 'lasik'], priceTier: 1.05, airportTransferMinutes: 40, description: 'Large academic hospital with cardiac and orthopaedic centres of excellence and a dedicated medical tourism department.', image: 'SC' },
  { slug: 'sierra-madre', name: 'Sierra Madre Medical Centre', countryCode: 'MX', city: 'Guadalajara', beds: 260, rating: 4.6, reviewCount: 540, intlPatientsPerYear: 3100, accreditations: ['COHAEP'], languages: ['English', 'Spanish'], specialties: ['bariatric', 'plastic-surgery', 'orthopedics'], procedures: ['sleeve-gastrectomy', 'rhinoplasty', 'knee-replacement'], priceTier: 1.0, airportTransferMinutes: 25, description: 'Bariatric and cosmetic specialists with short travel distance from the US border regions and bilingual staff.', image: 'SM' },
  { slug: 'rhein-klinik', name: 'Rhein Klinik Vital', countryCode: 'DE', city: 'Munich', beds: 340, rating: 4.9, reviewCount: 980, intlPatientsPerYear: 2400, accreditations: ['JCI', 'KTQ'], languages: ['English', 'German', 'Italian'], specialties: ['cardiology', 'fertility', 'ophthalmology', 'orthopedics'], procedures: ['bypass-surgery', 'ivf-cycle', 'lasik', 'knee-replacement'], priceTier: 1.1, airportTransferMinutes: 35, description: 'European standard of care with university-affiliated cardiology and a leading fertility clinic.', image: 'RK' },
  { slug: 'marina-bay-clinic', name: 'Marina Bay Clinic Group', countryCode: 'SG', city: 'Singapore', beds: 210, rating: 4.8, reviewCount: 730, intlPatientsPerYear: 4300, accreditations: ['JCI', 'MOH Singapore'], languages: ['English', 'Mandarin', 'Malay'], specialties: ['fertility', 'ophthalmology', 'cardiology'], procedures: ['ivf-cycle', 'lasik', 'bypass-surgery'], priceTier: 1.15, airportTransferMinutes: 20, description: 'Compact, highly regulated clinics with fast appointments and strong fertility and eye-care outcomes.', image: 'MB' },
  { slug: 'gulf-horizon', name: 'Gulf Horizon Hospital', countryCode: 'AE', city: 'Dubai', beds: 300, rating: 4.7, reviewCount: 610, intlPatientsPerYear: 2900, accreditations: ['JCI'], languages: ['English', 'Arabic', 'Urdu', 'Hindi'], specialties: ['cardiology', 'orthopedics', 'fertility'], procedures: ['bypass-surgery', 'knee-replacement', 'ivf-cycle'], priceTier: 1.05, airportTransferMinutes: 25, description: 'Modern facility with private suites, cardiology and orthopaedic programmes and a multilingual patient team.', image: 'GH' },
  { slug: 'kerala-wellness', name: 'Kerala Wellness Hospital', countryCode: 'IN', city: 'Kochi', beds: 180, rating: 4.5, reviewCount: 420, intlPatientsPerYear: 1800, accreditations: ['NABH'], languages: ['English', 'Malayalam', 'Arabic'], specialties: ['hair-restoration', 'dental', 'fertility'], procedures: ['hair-transplant', 'dental-implants', 'ivf-cycle'], priceTier: 0.9, airportTransferMinutes: 35, description: 'Boutique hospital with a focus on personal attention, affordable dental and hair-restoration packages and ayurvedic recovery options.', image: 'KW' },
];

const doctors = [
  { slug: 'dr-anika-raman', name: 'Dr. Anika Raman', title: 'Consultant Orthopaedic Surgeon', hospital: 'lotus-meridian', specialty: 'orthopedics', experienceYears: 18, languages: ['English', 'Tamil'], consultFeeUSD: 60, rating: 4.9, reviewCount: 312, bio: 'Specialises in complex knee and hip replacements with a focus on minimally invasive techniques and rapid recovery protocols.' },
  { slug: 'dr-vikram-sethi', name: 'Dr. Vikram Sethi', title: 'Interventional Cardiologist', hospital: 'lotus-meridian', specialty: 'cardiology', experienceYears: 22, languages: ['English', 'Hindi'], consultFeeUSD: 80, rating: 4.8, reviewCount: 404, bio: 'Leads the cardiac catheterisation team and has performed more than 3,000 coronary interventions.' },
  { slug: 'dr-elif-yilmaz', name: 'Dr. Elif Yılmaz', title: 'Dental Implantologist', hospital: 'bosphorus-health', specialty: 'dental', experienceYears: 12, languages: ['English', 'Turkish', 'German'], consultFeeUSD: 40, rating: 4.9, reviewCount: 527, bio: 'Full-mouth rehabilitation and immediate-load implants. Trained in Germany and Switzerland.' },
  { slug: 'dr-mehmet-kaya', name: 'Dr. Mehmet Kaya', title: 'Hair Restoration Surgeon', hospital: 'bosphorus-health', specialty: 'hair-restoration', experienceYears: 10, languages: ['English', 'Turkish', 'Russian'], consultFeeUSD: 35, rating: 4.7, reviewCount: 689, bio: 'FUE and sapphire-blade specialist with a natural-density approach and detailed pre-op planning.' },
  { slug: 'dr-napat-chaiyo', name: 'Dr. Napat Chaiyo', title: 'Cardiac Surgeon', hospital: 'siam-crest', specialty: 'cardiology', experienceYears: 20, languages: ['English', 'Thai', 'Japanese'], consultFeeUSD: 95, rating: 4.9, reviewCount: 611, bio: 'Performs off-pump bypass surgery and heads the hospital\'s heart-failure programme.' },
  { slug: 'dr-somchai-prasert', name: 'Dr. Somchai Prasert', title: 'Ophthalmic Laser Surgeon', hospital: 'siam-crest', specialty: 'ophthalmology', experienceYears: 15, languages: ['English', 'Thai'], consultFeeUSD: 50, rating: 4.8, reviewCount: 298, bio: 'Experienced in LASIK, SMILE and cataract surgery with a focus on pre-operative screening.' },
  { slug: 'dr-lucia-herrera', name: 'Dr. Lucía Herrera', title: 'Bariatric Surgeon', hospital: 'sierra-madre', specialty: 'bariatric', experienceYears: 14, languages: ['English', 'Spanish'], consultFeeUSD: 45, rating: 4.7, reviewCount: 345, bio: 'Laparoscopic weight-loss surgery with a multidisciplinary follow-up team including dietitians and psychologists.' },
  { slug: 'dr-diego-ortega', name: 'Dr. Diego Ortega', title: 'Plastic & Reconstructive Surgeon', hospital: 'sierra-madre', specialty: 'plastic-surgery', experienceYears: 16, languages: ['English', 'Spanish'], consultFeeUSD: 55, rating: 4.6, reviewCount: 221, bio: 'Facial aesthetics and rhinoplasty with a conservative, natural-result philosophy.' },
  { slug: 'dr-katharina-weiss', name: 'Dr. Katharina Weiss', title: 'Reproductive Endocrinologist', hospital: 'rhein-klinik', specialty: 'fertility', experienceYears: 17, languages: ['English', 'German'], consultFeeUSD: 120, rating: 4.9, reviewCount: 402, bio: 'Leads an IVF programme with individualised stimulation protocols and a high single-transfer success rate.' },
  { slug: 'dr-jonas-berger', name: 'Dr. Jonas Berger', title: 'Consultant Knee Surgeon', hospital: 'rhein-klinik', specialty: 'orthopedics', experienceYears: 19, languages: ['English', 'German'], consultFeeUSD: 110, rating: 4.9, reviewCount: 276, bio: 'Robot-assisted knee replacement and sports-injury reconstruction.' },
  { slug: 'dr-wei-lim', name: 'Dr. Wei Lim', title: 'Fertility Specialist', hospital: 'marina-bay-clinic', specialty: 'fertility', experienceYears: 13, languages: ['English', 'Mandarin'], consultFeeUSD: 100, rating: 4.8, reviewCount: 189, bio: 'Focus on fertility preservation and egg-freezing programmes with fast, same-week appointments.' },
  { slug: 'dr-priya-nair', name: 'Dr. Priya Nair', title: 'Dental & Aesthetic Dentist', hospital: 'kerala-wellness', specialty: 'dental', experienceYears: 9, languages: ['English', 'Malayalam'], consultFeeUSD: 25, rating: 4.6, reviewCount: 166, bio: 'Smile design and implant dentistry with digital planning and same-day temporary crowns.' },
];

const testimonials = [
  { name: 'Mark T.', origin: 'Chicago, USA', procedure: 'Knee replacement · Chennai', quote: 'The coordinator handled everything from visa letters to airport pickup. My knee surgery cost a fraction of the quote back home.' },
  { name: 'Sofia R.', origin: 'London, UK', procedure: 'Dental implants · Istanbul', quote: 'I had six implants in one week with clear pricing up front. The team answered every WhatsApp message within the hour.' },
  { name: 'Ahmed K.', origin: 'Riyadh, KSA', procedure: 'Cardiac bypass · Bangkok', quote: 'Verified accreditation and a doctor who explained every step in English. Recovery support continued after I flew home.' },
];

const faqs = [
  { q: 'Is CareBridge a hospital?', a: 'No. CareBridge is a care-coordination platform. We connect you with accredited hospitals and doctors, and help you plan travel, payments and follow-up care.' },
  { q: 'How do you verify hospitals?', a: 'Every listed hospital holds at least one internationally recognised accreditation (such as JCI or NABH). We re-verify accreditations every 12 months and publish outcome data where available.' },
  { q: 'Is the price on the site final?', a: 'Prices shown are indicative ranges. Your coordinator provides a written, itemised quote after reviewing your medical records. Hidden fees are not allowed.' },
  { q: 'What does it cost to use CareBridge?', a: 'Browsing and cost estimates are free. Patients pay only for the treatment and travel they choose. Hospitals pay us a service fee on successful bookings.' },
  { q: 'Do you handle payments?', a: 'Payments go into a secure escrow and are released to the hospital after treatment is completed, so you are protected if plans change.' },
  { q: 'What about aftercare once I am home?', a: 'Your treating doctor provides remote follow-up for at least 90 days, and we coordinate any local clinician you need to see.' },
];

module.exports = { countries, specialties, procedures, hospitals, doctors, testimonials, faqs };
