import { v4 as uuidv4 } from 'uuid';

const COUNTIES = [
  'Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Kiambu',
  'Machakos', 'Nyeri', 'Mandera', 'Wajir', 'Kilifi', 'Bungoma',
  'Homa Bay', 'Migori', 'Kakamega', 'Meru', 'Garissa', 'Embu',
];

const FACILITIES = [
  { name: 'Sunrise Medical Centre', county: 'Nairobi', level: 4 },
  { name: 'Lake Region Hospital', county: 'Kisumu', level: 3 },
  { name: 'Bwana Afya Clinic', county: 'Mombasa', level: 2 },
  { name: 'Highlands Health Hub', county: 'Nakuru', level: 3 },
  { name: 'Savannah Medical Services', county: 'Mandera', level: 3 },
  { name: 'Coast General Annex', county: 'Kilifi', level: 4 },
  { name: 'Rift Valley Care Centre', county: 'Eldoret', level: 3 },
  { name: 'Metro Wellness Hospital', county: 'Nairobi', level: 3 },
  { name: 'Unity Health Services', county: 'Bungoma', level: 2 },
  { name: 'Premier Diagnostics Lab', county: 'Nairobi', level: 4 },
  { name: 'Excel Healthcare Ltd', county: 'Homa Bay', level: 2 },
  { name: 'Grace Hospital', county: 'Migori', level: 3 },
  { name: 'Baringo Medical Centre', county: 'Eldoret', level: 2 },
  { name: 'Tana River Health Hub', county: 'Garissa', level: 3 },
  { name: 'Mt. Kenya Specialist', county: 'Nyeri', level: 4 },
];

const PROCEDURES = [
  { code: 'SHA-01-001', name: 'Outpatient Consultation', tariff: 1500, cat: 'OPD' },
  { code: 'SHA-01-002', name: 'Specialist Consultation', tariff: 3500, cat: 'OPD' },
  { code: 'SHA-02-001', name: 'Full Blood Count', tariff: 800, cat: 'LAB' },
  { code: 'SHA-02-002', name: 'Renal Function Tests', tariff: 1500, cat: 'LAB' },
  { code: 'SHA-03-001', name: 'Chest X-Ray', tariff: 2500, cat: 'RAD' },
  { code: 'SHA-03-004', name: 'MRI - Brain', tariff: 25000, cat: 'RAD' },
  { code: 'SHA-04-001', name: 'Normal Delivery', tariff: 25000, cat: 'MAT-NORMAL' },
  { code: 'SHA-04-002', name: 'Caesarean Section', tariff: 80000, cat: 'MAT-CS' },
  { code: 'SHA-05-002', name: 'Appendectomy', tariff: 120000, cat: 'SURG-MAJOR' },
  { code: 'SHA-05-003', name: 'Cardiac Surgery', tariff: 450000, cat: 'SURG-MAJOR' },
  { code: 'SHA-06-001', name: 'ICU Admission (per day)', tariff: 35000, cat: 'ICU' },
  { code: 'SHA-07-001', name: 'Dialysis Session', tariff: 12000, cat: 'DIALYSIS' },
  { code: 'SHA-08-001', name: 'Chemotherapy Cycle', tariff: 85000, cat: 'ONCO' },
];

const ICD_CODES = ['1C62', 'BA80', 'DA90', 'KA00', '5A11', 'JA65', 'CA00', '2A00', '1A00', 'FA20', '8B20', 'DB30'];

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function generateSyntheticClaims(count = 200) {
  const claims = [];
  const fraudRate = 0.28;

  for (let i = 0; i < count; i++) {
    const fac = pick(FACILITIES);
    const proc = pick(PROCEDURES);
    const isFraud = Math.random() < fraudRate;
    const multiplier = isFraud ? 1.5 + Math.random() * 3.5 : 0.7 + Math.random() * 0.6;
    const amount = Math.round(proc.tariff * multiplier);

    const monthOffset = rand(0, 5);
    const day = rand(1, 28);
    const claimDate = `2025-${String(monthOffset + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    // For fraud claims, sometimes use a facility level that can't handle the procedure
    let facilityLevel = fac.level;
    if (isFraud && Math.random() < 0.3) {
      facilityLevel = 2;
    }

    const submissionHour = isFraud && Math.random() < 0.25
      ? pick([1, 2, 3, 4, 23, 0])
      : rand(7, 18);

    claims.push({
      claim_ref: `CLM-${String(2025000 + i).padStart(7, '0')}`,
      patient_id: `SHA-${rand(100000000, 999999999)}`,
      facility_name: fac.name,
      facility_level: facilityLevel,
      county: fac.county,
      procedure_code: proc.code,
      procedure_name: proc.name,
      icd11_code: pick(ICD_CODES),
      amount: amount,
      billed_amount: amount,
      claim_date: claimDate,
      submission_hour: submissionHour,
    });
  }

  // Inject some duplicate claims
  for (let i = 0; i < Math.floor(count * 0.05); i++) {
    const original = pick(claims);
    const dup = { ...original };
    dup.claim_ref = `CLM-${String(2025000 + count + i).padStart(7, '0')}`;
    dup.amount = Math.round(original.amount * (0.95 + Math.random() * 0.1));
    const origDate = new Date(original.claim_date);
    origDate.setDate(origDate.getDate() + rand(0, 2));
    dup.claim_date = origDate.toISOString().split('T')[0];
    claims.push(dup);
  }

  return claims;
}
