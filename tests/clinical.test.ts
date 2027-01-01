import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildClinicalReport,
  calculateDerivedIndices,
  calculateEgfr2021,
  calculateFib4,
  calculateHomaIr,
  calculatePhenoAge,
  calculateTyG,
} from '../src/lib/clinical/engine';
import { parseLabReportText, SAMPLE_CN_REPORT, SAMPLE_US_REPORT } from '../src/lib/clinical/parser';
import { evaluateQuickScreener } from '../src/lib/clinical/screener';
import { buildShareQueryParams, decodeSharePayload } from '../src/lib/clinical/share';
import { siToUs, usToSi } from '../src/lib/clinical/units';
import { BIOMARKERS } from '../src/lib/clinical/biomarkers';

test('Golden Levine 2018 PhenoAge verification (matches BioAge R package reference)', () => {
  const result = calculatePhenoAge({
    age: 50,
    sex: 'male',
    valuesSi: {
      albumin: 44.0,
      creatinine: 79.56,
      glucose: 5.0,
      crp: 1.0, // mg/L -> 0.10 mg/dL internally
      lymphocytePct: 30.0,
      mcv: 90.0,
      rdw: 13.0,
      alp: 70.0,
      wbc: 6.0,
    },
  });

  assert.ok(result.xb > -9.1 && result.xb < -8.98, `Unexpected xb: ${result.xb}`);
  assert.ok(
    result.mortality10Yr >= 0.022 && result.mortality10Yr <= 0.0245,
    `Unexpected M: ${result.mortality10Yr}`
  );
  assert.ok(
    result.phenoAge >= 42.05 && result.phenoAge <= 42.35,
    `Expected ~42.24 yrs, got ${result.phenoAge}`
  );
  assert.ok(result.phenoAgeAccel < -7.5 && result.phenoAgeAccel > -8.1);
});

test('Zero-crash adversarial fuzz test (CRP=0, negative, NaN, Infinity, extremes)', () => {
  const result = calculatePhenoAge({
    age: Number.NaN,
    sex: 'female',
    valuesSi: {
      albumin: -10,
      creatinine: 0,
      glucose: Number.POSITIVE_INFINITY,
      crp: 0,
      lymphocytePct: Number.NaN,
      mcv: 999,
      rdw: -5,
      alp: 0,
      wbc: Number.NaN,
    },
  });

  assert.ok(Number.isFinite(result.phenoAge));
  assert.ok(Number.isFinite(result.mortality10Yr));
  assert.ok(Number.isFinite(result.phenoAgeAccel));
  assert.ok(result.phenoAge >= 10 && result.phenoAge <= 120);
  for (const c of result.contributions) {
    assert.ok(Number.isFinite(c.yearsImpact));
  }
});

test('SI <-> US unit conversion round-trip precision (< 1e-4 relative error)', () => {
  for (const marker of BIOMARKERS) {
    const midSi = (marker.optimalRangeSi.min + marker.optimalRangeSi.max) / 2;
    const roundTrip = usToSi(marker.key, siToUs(marker.key, midSi));
    const err = Math.abs(roundTrip - midSi) / Math.max(midSi, 1);
    assert.ok(err < 1e-4, `Round-trip drift for ${marker.key}: ${err}`);
  }
});

test('CKD-EPI 2021 race-free eGFR golden vectors (NEJM Inker 2021)', () => {
  // Female age 40, Scr 0.6 mg/dL (53.0406 umol/L) -> ~116 mL/min/1.73m²
  const fLow = calculateEgfr2021(0.6 * 88.401, 40, 'female');
  assert.ok(fLow > 113 && fLow < 119, `Female 0.6 got ${fLow}`);

  // Female age 40, Scr 1.4 mg/dL -> ~48 mL/min/1.73m²
  const fHigh = calculateEgfr2021(1.4 * 88.401, 40, 'female');
  assert.ok(fHigh > 46 && fHigh < 51, `Female 1.4 got ${fHigh}`);

  // Male age 40, Scr 0.8 mg/dL -> ~117 mL/min/1.73m²
  const mLow = calculateEgfr2021(0.8 * 88.401, 40, 'male');
  assert.ok(mLow > 113 && mLow < 120, `Male 0.8 got ${mLow}`);

  // Male age 60, Scr 1.8 mg/dL -> ~41 mL/min/1.73m²
  const mHigh = calculateEgfr2021(1.8 * 88.401, 60, 'male');
  assert.ok(mHigh > 38 && mHigh < 44, `Male 1.8 got ${mHigh}`);
});

test('Derived clinical indices (TyG, HOMA-IR, Remnant-C, FIB-4, NLR, eAG) & ApoB discordance', () => {
  const tyg = calculateTyG(100 * 0.01129, 90 * 0.0555);
  assert.ok(Math.abs(tyg - Math.log((100 * 90) / 2)) < 0.01, `TyG got ${tyg}`);

  const homa = calculateHomaIr(90 * 0.0555, 5 * 6.945);
  assert.ok(Math.abs(homa - (90 * 5) / 405) < 0.02, `HOMA got ${homa}`);

  const fib4 = calculateFib4(50, 40, 25, 200);
  assert.ok(Math.abs(fib4 - 2.0) < 0.01, `FIB-4 got ${fib4}`);

  const indices = calculateDerivedIndices({
    age: 42,
    sex: 'male',
    valuesSi: {
      creatinine: 82,
      glucose: 5.2,
      triglycerides: 1.8,
      hdl: 1.0,
      ldl: 2.4, // ~93 mg/dL (< 100)
      totalCholesterol: 4.5, // Non-HDL ~135 mg/dL (>= 130)
      apob: 1.05, // 105 mg/dL (>= 90) -> DISCORDANCE!
      hba1c: 5.4,
      fastingInsulin: 45,
      ast: 24,
      alt: 28,
      platelets: 240,
      neutrophilPct: 60,
      lymphocytePct: 30,
    },
  });

  const nonHdl = indices.find((d) => d.id === 'non_hdl');
  assert.ok(nonHdl?.discordanceFlag === true, 'Expected ApoB/Non-HDL discordance flag');
  assert.ok(indices.find((d) => d.id === 'nlr')?.value === 2);
  assert.ok(indices.find((d) => d.id === 'remnant_c') !== undefined);
  assert.ok(indices.find((d) => d.id === 'eag') !== undefined);
});

test('What-If sensitivity monotonicity (lower Glu/CRP/RDW and higher Alb reduce PhenoAge)', () => {
  const base = {
    age: 40,
    sex: 'male' as const,
    valuesSi: {
      albumin: 41,
      creatinine: 85,
      glucose: 5.8,
      crp: 2.5,
      lymphocytePct: 26,
      mcv: 92,
      rdw: 13.8,
      alp: 85,
      wbc: 7.0,
    },
  };
  const bAge = calculatePhenoAge(base).phenoAge;
  assert.ok(calculatePhenoAge({ ...base, valuesSi: { ...base.valuesSi, glucose: 4.7 } }).phenoAge < bAge);
  assert.ok(calculatePhenoAge({ ...base, valuesSi: { ...base.valuesSi, crp: 0.4 } }).phenoAge < bAge);
  assert.ok(calculatePhenoAge({ ...base, valuesSi: { ...base.valuesSi, rdw: 12.2 } }).phenoAge < bAge);
  assert.ok(calculatePhenoAge({ ...base, valuesSi: { ...base.valuesSi, albumin: 47 } }).phenoAge < bAge);
});

test('Bilingual lab report parser extracts Chinese hospital & Quest US reports cleanly', () => {
  const cn = parseLabReportText(SAMPLE_CN_REPORT, 'SI');
  const cnKeys = new Set(cn.fields.map((f) => f.key));
  for (const required of ['albumin', 'creatinine', 'glucose', 'crp', 'lymphocytePct', 'mcv', 'rdw', 'alp', 'wbc', 'apob'] as const) {
    assert.ok(cnKeys.has(required), `Missing CN key: ${required}`);
  }
  const cnAlb = cn.fields.find((f) => f.key === 'albumin')!;
  assert.ok(Math.abs(cnAlb.valueSi - 42.5) < 0.01);

  const us = parseLabReportText(SAMPLE_US_REPORT, 'US');
  const usKeys = new Set(us.fields.map((f) => f.key));
  for (const required of ['albumin', 'creatinine', 'glucose', 'crp', 'lymphocytePct', 'mcv', 'rdw', 'alp', 'wbc', 'fastingInsulin'] as const) {
    assert.ok(usKeys.has(required), `Missing US key: ${required}`);
  }
  const usGlu = us.fields.find((f) => f.key === 'glucose')!;
  assert.ok(Math.abs(usGlu.valueSi - 84 * 0.0555) < 0.02);

  // Garbage / empty input never throws
  const empty = parseLabReportText('');
  assert.equal(empty.fields.length, 0);
});

test('Share URL encodes zero raw biomarkers (P2 privacy) and resists malformed/XSS params', () => {
  const report = buildClinicalReport({
    age: 34,
    sex: 'male',
    valuesSi: {
      albumin: 42,
      creatinine: 88,
      glucose: 5.65,
      crp: 2.3,
      lymphocytePct: 24,
      mcv: 94.5,
      rdw: 13.8,
      alp: 92,
      wbc: 7.2,
    },
  });

  const qs = buildShareQueryParams(report, 'en');
  for (const forbidden of ['glucose', 'crp', 'albumin', 'creatinine', 'rdw', 'wbc', 'alp', 'mcv', 'lymph']) {
    assert.ok(!qs.toLowerCase().includes(forbidden), `Raw biomarker leaked in share URL: ${forbidden}`);
  }

  const sanitized = decodeSharePayload({
    age: '<script>alert(1)</script>',
    bio: '99999',
    m: '-50',
    tier: 'evil_tier',
  });
  assert.equal(sanitized.age, 34);
  assert.equal(sanitized.bio, 120);
  assert.equal(sanitized.scores.m, 1);
  assert.ok(['elite_longevity', 'biological_youth', 'on_track', 'hidden_gap', 'accelerated_aging'].includes(sanitized.tier));
});

test('Missing core biomarker detection sets isEstimated transparently', () => {
  const partial = calculatePhenoAge({
    age: 36,
    sex: 'male',
    valuesSi: {
      albumin: 45,
      creatinine: 80,
      glucose: 4.9,
      // crp and alp omitted intentionally
      lymphocytePct: 31,
      mcv: 88,
      rdw: 12.6,
      wbc: 5.5,
    },
  });
  assert.equal(partial.isEstimated, true);
  assert.deepEqual(partial.missingCoreKeys.sort(), ['alp', 'crp']);

  const complete = calculatePhenoAge({
    age: 36,
    sex: 'male',
    valuesSi: {
      albumin: 45,
      creatinine: 80,
      glucose: 4.9,
      crp: 0.6,
      lymphocytePct: 31,
      mcv: 88,
      rdw: 12.6,
      alp: 62,
      wbc: 5.5,
    },
  });
  assert.equal(complete.isEstimated, false);
  assert.equal(complete.missingCoreKeys.length, 0);
});

test('Sex-specific reference & optimal ranges differentiate Male vs Female creatinine', () => {
  const reportMale = buildClinicalReport({
    age: 35,
    sex: 'male',
    valuesSi: { creatinine: 85 },
  });
  const reportFemale = buildClinicalReport({
    age: 35,
    sex: 'female',
    valuesSi: { creatinine: 85 },
  });
  const mCr = reportMale.evaluations.find((e) => e.key === 'creatinine')!;
  const fCr = reportFemale.evaluations.find((e) => e.key === 'creatinine')!;
  assert.equal(mCr.status, 'optimal');
  assert.equal(fCr.status, 'elevated_risk');
});

test('Hardened parser handles <0.5 CRP, comma-grouped WBC/PLT, uIU/mL insulin, and inline ref ranges', () => {
  const messy = `
超敏C反应蛋白 (0-3.0 mg/L): < 0.5 mg/L
WBC: 6,200 /uL
Platelets: 245,000 /uL
空腹胰岛素: 7.2 µIU/mL
空腹血糖 (3.9-6.1 mmol/L) 5.4 mmol/L
`;
  const res = parseLabReportText(messy, 'SI');
  const map = new Map(res.fields.map((f) => [f.key, f]));

  const crp = map.get('crp')!;
  assert.ok(crp, 'Missing crp');
  assert.equal(crp.belowLimit, true);
  assert.ok(crp.valueSi > 0.25 && crp.valueSi < 0.35, `Expected ~0.30, got ${crp.valueSi}`);

  const wbc = map.get('wbc')!;
  assert.ok(wbc && Math.abs(wbc.valueSi - 6.2) < 0.01, `Expected WBC 6.2, got ${wbc?.valueSi}`);

  const plt = map.get('platelets')!;
  assert.ok(plt && Math.abs(plt.valueSi - 245) < 0.01, `Expected PLT 245, got ${plt?.valueSi}`);

  const ins = map.get('fastingInsulin')!;
  assert.ok(ins && Math.abs(ins.valueSi - 7.2 * 6.945) < 0.2, `Expected ~50 pmol/L, got ${ins?.valueSi}`);

  const glu = map.get('glucose')!;
  assert.ok(glu && Math.abs(glu.valueSi - 5.4) < 0.01, `Expected GLU 5.4 (not ref range 3.9), got ${glu?.valueSi}`);
});

test('30-second lifestyle screener returns bounded risk range and 3 priority biomarkers', () => {
  const healthy = evaluateQuickScreener({
    age: 30,
    sex: 'female',
    sleep: 'regular',
    exercise: 'active',
    diet: 'clean',
    stress: 'energetic',
  });
  const strained = evaluateQuickScreener({
    age: 42,
    sex: 'male',
    sleep: 'chronic_late',
    exercise: 'sedentary',
    diet: 'high_sugar_late',
    stress: 'chronic_fatigue',
  });
  assert.ok(healthy.vitalityScore > 90 && healthy.estimatedGapMax < 0);
  assert.ok(strained.vitalityScore < 30 && strained.estimatedGapMin > 2);
  assert.equal(strained.priorityLabs.length, 3);

  const edge = evaluateQuickScreener({
    age: Number.NaN,
    sex: 'male',
    sleep: 'regular',
    exercise: 'light',
    diet: 'takeout',
    stress: 'afternoon_slump',
  });
  assert.ok(Number.isFinite(edge.vitalityScore));
});
