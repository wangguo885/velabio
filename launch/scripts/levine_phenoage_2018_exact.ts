/**
 * Exact Levine et al. (2018, Aging) PhenoAge reference implementation in TypeScript.
 * Interactive zero-upload web calculator: https://velabio.vercel.app
 * Source repository: https://github.com/wangguo885/velabio
 *
 * Common bugs avoided here:
 *  1) Gompertz scaling MUST divide (exp(120 * gamma) - 1) by gamma (~197.21814), NOT leave it as 1.51714!
 *  2) hs-CRP reported in mg/L MUST be divided by 10 -> mg/dL before Math.log().
 *  3) Computing -ln(1 - M) = scale * exp(xb) directly prevents floating-point ln(0) underflow.
 */

export interface LevinePhenoAgeInput {
  ageYears: number;
  albumin_gL: number; // US g/dL * 10
  creatinine_umolL: number; // US mg/dL * 88.401
  glucose_mmolL: number; // US mg/dL * 0.0555
  hsCrp_mgL: number; // modern lab mg/L (converted to mg/dL inside via / 10)
  lymphocytePct: number; // %
  mcv_fL: number; // fL
  rdwPct: number; // %
  alp_UL: number; // U/L
  wbc_10e9L: number; // 10^9/L (== 10^3/uL)
}

export function calculateLevinePhenoAge(input: LevinePhenoAgeInput) {
  const crpMgDl = Math.max(input.hsCrp_mgL / 10, 0.005);

  const xb =
    -19.90667 -
    0.03359 * input.albumin_gL +
    0.00951 * input.creatinine_umolL +
    0.19532 * input.glucose_mmolL +
    0.09537 * Math.log(crpMgDl) -
    0.012 * input.lymphocytePct +
    0.02676 * input.mcv_fL +
    0.33062 * input.rdwPct +
    0.00187 * input.alp_UL +
    0.05542 * input.wbc_10e9L +
    0.08035 * input.ageYears;

  const gamma = 0.007692696;
  const scale = (Math.exp(120 * gamma) - 1) / gamma; // ≈ 197.21814
  const negLnOneMinusM = Math.max(scale * Math.exp(xb), 1e-12);
  const mortality10Yr = 1 - Math.exp(-negLnOneMinusM);
  const phenoAge = 141.50225 + Math.log(0.0055305 * negLnOneMinusM) / 0.090165;

  return {
    xb: Number(xb.toFixed(4)),
    mortality10Yr: Number(mortality10Yr.toFixed(4)),
    phenoAge: Number(phenoAge.toFixed(2)),
    phenoAgeAccel: Number((phenoAge - input.ageYears).toFixed(2)),
  };
}

// Golden BioAge R reference vector -> PhenoAge ≈ 42.2 yrs, M ≈ 0.0232
// console.log(calculateLevinePhenoAge({ ageYears: 50, albumin_gL: 44, creatinine_umolL: 79.56, glucose_mmolL: 5.0, hsCrp_mgL: 1.0, lymphocytePct: 30, mcv_fL: 90, rdwPct: 13, alp_UL: 70, wbc_10e9L: 6.0 }));
