import type { BiomarkerKey, UnitSystem } from './types';

/**
 * Exact unit conversion multipliers from US conventional units to SI / international units.
 * All internal clinical math operates on SI units unless a published equation explicitly
 * requires mg/dL (handled cleanly in engine.ts).
 */
export const US_TO_SI_FACTOR: Record<BiomarkerKey, number> = {
  albumin: 10, // g/dL -> g/L
  creatinine: 88.401, // mg/dL -> µmol/L
  glucose: 0.0555, // mg/dL -> mmol/L  (1 / 18.018 ≈ 0.0555)
  crp: 1, // mg/L -> mg/L (Levine divides by 10 internally for mg/dL)
  lymphocytePct: 1, // %
  mcv: 1, // fL
  rdw: 1, // %
  alp: 1, // U/L
  wbc: 1, // 10^3/µL == 10^9/L
  triglycerides: 0.01129, // mg/dL -> mmol/L (1 / 88.57)
  hdl: 0.02586, // mg/dL -> mmol/L (1 / 38.67)
  ldl: 0.02586, // mg/dL -> mmol/L (1 / 38.67)
  totalCholesterol: 0.02586, // mg/dL -> mmol/L (1 / 38.67)
  apob: 0.01, // mg/dL -> g/L
  hba1c: 1, // %
  fastingInsulin: 6.945, // µU/mL -> pmol/L
  ast: 1, // U/L
  alt: 1, // U/L
  platelets: 1, // 10^3/µL == 10^9/L
  neutrophilPct: 1, // %
};

export function toSafeFinite(value: unknown, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value.trim());
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function toSafePositive(value: unknown, fallback: number, minFloor = 1e-6): number {
  const n = toSafeFinite(value, fallback);
  return n > minFloor ? n : fallback;
}

export function usToSi(key: BiomarkerKey, valueUs: number): number {
  const factor = US_TO_SI_FACTOR[key];
  return valueUs * factor;
}

export function siToUs(key: BiomarkerKey, valueSi: number): number {
  const factor = US_TO_SI_FACTOR[key];
  return factor === 0 ? valueSi : valueSi / factor;
}

export function convertForDisplay(key: BiomarkerKey, valueSi: number, system: UnitSystem): number {
  return system === 'SI' ? valueSi : siToUs(key, valueSi);
}

export function convertFromInput(key: BiomarkerKey, valueInput: number, system: UnitSystem): number {
  return system === 'SI' ? valueInput : usToSi(key, valueInput);
}

/** Explicit clinical helpers used inside peer-reviewed equations */
export const glucoseMmolToMgDl = (mmol: number): number => mmol / US_TO_SI_FACTOR.glucose;
export const creatinineUmolToMgDl = (umol: number): number => umol / US_TO_SI_FACTOR.creatinine;
export const tgMmolToMgDl = (mmol: number): number => mmol / US_TO_SI_FACTOR.triglycerides;
export const cholMmolToMgDl = (mmol: number): number => mmol / US_TO_SI_FACTOR.totalCholesterol;
export const apobGLToMgDl = (gL: number): number => gL / US_TO_SI_FACTOR.apob;
export const insulinPmolToUUml = (pmol: number): number => pmol / US_TO_SI_FACTOR.fastingInsulin;
export const crpMgLToMgDl = (mgL: number): number => mgL / 10;

export function formatNumber(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '—';
  const rounded = Number(value.toFixed(decimals));
  return rounded.toFixed(decimals);
}
