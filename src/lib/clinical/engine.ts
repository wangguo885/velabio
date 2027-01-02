import { BIOMARKER_MAP, CORE_KEYS, getBiomarkerRanges, SYSTEM_META } from './biomarkers';
import type {
  BiomarkerContribution,
  BiomarkerEvaluation,
  BiomarkerKey,
  BiomarkerStatus,
  BiomarkerSystem,
  BiomarkerValuesSi,
  ClinicalReport,
  DerivedIndexResult,
  LabPanelInput,
  LongevityTier,
  PhenoAgeResult,
  ProtocolRecommendation,
  Sex,
  SystemScore,
} from './types';
import {
  apobGLToMgDl,
  cholMmolToMgDl,
  clamp,
  creatinineUmolToMgDl,
  crpMgLToMgDl,
  glucoseMmolToMgDl,
  insulinPmolToUUml,
  tgMmolToMgDl,
  toSafePositive,
} from './units';

/** Default physiological fallbacks (in SI) used only if a core value is missing/NaN */
export const DEFAULT_CORE_SI = {
  albumin: 44.0, // g/L
  creatinine: 79.56, // µmol/L (0.9 mg/dL)
  glucose: 5.0, // mmol/L (90 mg/dL)
  crp: 1.0, // mg/L (0.10 mg/dL)
  lymphocytePct: 30.0, // %
  mcv: 90.0, // fL
  rdw: 13.0, // %
  alp: 70.0, // U/L
  wbc: 6.0, // 10^9/L
} as const;

/** Exact Levine et al. (2018, Aging) coefficients & Gompertz scaling */
const LEVINE = {
  intercept: -19.90667,
  albumin: -0.03359, // g/L
  creatinine: 0.00951, // µmol/L
  glucose: 0.19532, // mmol/L
  lnCrpMgDl: 0.09537, // ln(mg/dL)
  lymphocytePct: -0.012, // %
  mcv: 0.02676, // fL
  rdw: 0.33062, // %
  alp: 0.00187, // U/L
  wbc: 0.05542, // 10^9/L
  age: 0.08035, // years
  gamma: 0.007692696,
  months: 120,
  mortalityIntercept: 141.50225,
  mortalityFactor: 0.0055305,
  mortalitySlope: 0.090165,
} as const;

// ≈ 197.21814 — prevents the classic omission bug where / gamma is dropped
const GOMPERTZ_SCALE = (Math.exp(LEVINE.months * LEVINE.gamma) - 1) / LEVINE.gamma;

function sanitizeCoreInput(valuesSi: BiomarkerValuesSi) {
  return {
    albumin: clamp(toSafePositive(valuesSi.albumin, DEFAULT_CORE_SI.albumin), 15, 65),
    creatinine: clamp(toSafePositive(valuesSi.creatinine, DEFAULT_CORE_SI.creatinine), 15, 800),
    glucose: clamp(toSafePositive(valuesSi.glucose, DEFAULT_CORE_SI.glucose), 2.0, 28.0),
    crpMgL: clamp(toSafePositive(valuesSi.crp, DEFAULT_CORE_SI.crp, 0), 0.05, 100),
    lymphocytePct: clamp(toSafePositive(valuesSi.lymphocytePct, DEFAULT_CORE_SI.lymphocytePct), 2, 85),
    mcv: clamp(toSafePositive(valuesSi.mcv, DEFAULT_CORE_SI.mcv), 55, 130),
    rdw: clamp(toSafePositive(valuesSi.rdw, DEFAULT_CORE_SI.rdw), 9.0, 26.0),
    alp: clamp(toSafePositive(valuesSi.alp, DEFAULT_CORE_SI.alp), 10, 600),
    wbc: clamp(toSafePositive(valuesSi.wbc, DEFAULT_CORE_SI.wbc), 1.0, 40.0),
  };
}

function phenoAgeFromXb(xb: number): number {
  const safeNegLnOneMinusM = Math.max(GOMPERTZ_SCALE * Math.exp(clamp(xb, -25, 15)), 1e-12);
  return (
    LEVINE.mortalityIntercept +
    Math.log(LEVINE.mortalityFactor * safeNegLnOneMinusM) / LEVINE.mortalitySlope
  );
}

const LEVINE_LINEAR_COEFF: Record<string, number> = {
  albumin: LEVINE.albumin,
  creatinine: LEVINE.creatinine,
  glucose: LEVINE.glucose,
  lymphocytePct: LEVINE.lymphocytePct,
  mcv: LEVINE.mcv,
  rdw: LEVINE.rdw,
  alp: LEVINE.alp,
  wbc: LEVINE.wbc,
};

function computeRawLevine(age: number, core: ReturnType<typeof sanitizeCoreInput>) {
  const crpMgDl = Math.max(crpMgLToMgDl(core.crpMgL), 0.005); // prevents ln(0) = -Infinity
  const lnCrp = Math.log(crpMgDl);
  const xb =
    LEVINE.intercept +
    LEVINE.albumin * core.albumin +
    LEVINE.creatinine * core.creatinine +
    LEVINE.glucose * core.glucose +
    LEVINE.lnCrpMgDl * lnCrp +
    LEVINE.lymphocytePct * core.lymphocytePct +
    LEVINE.mcv * core.mcv +
    LEVINE.rdw * core.rdw +
    LEVINE.alp * core.alp +
    LEVINE.wbc * core.wbc +
    LEVINE.age * age;

  // Directly compute -ln(1 - M) = scale * exp(xb) to prevent floating-point underflow when M -> 1
  const safeNegLnOneMinusM = Math.max(GOMPERTZ_SCALE * Math.exp(clamp(xb, -25, 15)), 1e-12);
  const mortality10Yr = clamp(1 - Math.exp(-safeNegLnOneMinusM), 0, 0.999999);
  const rawPhenoAge =
    LEVINE.mortalityIntercept +
    Math.log(LEVINE.mortalityFactor * safeNegLnOneMinusM) / LEVINE.mortalitySlope;

  return { xb, lnCrp, mortality10Yr, rawPhenoAge };
}

export function evaluateBiomarker(key: BiomarkerKey, rawValSi: number, sex: Sex = 'male'): BiomarkerEvaluation {
  const def = BIOMARKER_MAP[key];
  const { hospitalRangeSi, optimalRangeSi } = getBiomarkerRanges(key, sex);
  const valueSi = clamp(toSafePositive(rawValSi, (optimalRangeSi.min + optimalRangeSi.max) / 2, 0), 0, def.sliderMaxSi * 5);
  const inHospitalRange = valueSi >= hospitalRangeSi.min && valueSi <= hospitalRangeSi.max;
  const inOptimalRange = valueSi >= optimalRangeSi.min && valueSi <= optimalRangeSi.max;

  let status: BiomarkerStatus;
  if (inOptimalRange) {
    status = 'optimal';
  } else if (
    (def.direction === 'lower_better' && valueSi < optimalRangeSi.min) ||
    (def.direction === 'higher_better' && valueSi > optimalRangeSi.max)
  ) {
    status = 'optimal';
  } else if (inHospitalRange) {
    status = 'normal_suboptimal';
  } else {
    status = 'elevated_risk';
  }

  const span = Math.max(def.sliderMaxSi - def.sliderMinSi, 1e-6);
  const positionPct = clamp(((valueSi - def.sliderMinSi) / span) * 100, 0, 100);

  return { key, valueSi, status, inHospitalRange, inOptimalRange, positionPct };
}

function getOptimalTargetSi(key: BiomarkerKey, sex: Sex = 'male'): number {
  const def = BIOMARKER_MAP[key];
  const { optimalRangeSi } = getBiomarkerRanges(key, sex);
  if (def.direction === 'lower_better') {
    return optimalRangeSi.min + (optimalRangeSi.max - optimalRangeSi.min) * 0.55;
  }
  if (def.direction === 'higher_better') {
    return optimalRangeSi.min + (optimalRangeSi.max - optimalRangeSi.min) * 0.65;
  }
  return (optimalRangeSi.min + optimalRangeSi.max) / 2;
}

function classifyTier(accel: number, suboptimalDespiteNormal: number): LongevityTier {
  if (accel <= -5) return 'elite_longevity';
  if (accel <= -1.5) return 'biological_youth';
  if (accel <= 1.0) return 'on_track';
  if (accel <= 4.0 || (accel > 1.0 && suboptimalDespiteNormal >= 2)) return 'hidden_gap';
  return 'accelerated_aging';
}

/** Smooth NHANES-calibrated cohort percentile estimate (higher = younger/healthier than peers) */
function estimateCohortPercentile(accel: number): number {
  // Approximate SD of PhenoAgeAccel in general adult NHANES population ≈ 5.5 yrs
  const z = -accel / 5.5;
  // Logistic approximation to normal CDF
  const cdf = 1 / (1 + Math.exp(-1.702 * z));
  return clamp(Math.round(cdf * 100), 1, 99);
}

export function calculatePhenoAge(input: LabPanelInput): PhenoAgeResult {
  const chronologicalAge = clamp(toSafePositive(input.age, 35), 18, 100);
  const sex = input.sex ?? 'male';
  const missingCoreKeys = CORE_KEYS.filter((k) => {
    const val = input.valuesSi[k];
    if (k === 'crp') {
      return typeof val !== 'number' || !Number.isFinite(val) || val < 0;
    }
    return typeof val !== 'number' || !Number.isFinite(val) || val <= 0;
  });
  const isEstimated = missingCoreKeys.length > 0;

  const core = sanitizeCoreInput(input.valuesSi);
  const { xb, lnCrp, mortality10Yr, rawPhenoAge } = computeRawLevine(chronologicalAge, core);

  const clampedDisplay = rawPhenoAge < 10 || rawPhenoAge > 120 || !Number.isFinite(rawPhenoAge);
  const phenoAge = Number.isFinite(rawPhenoAge) ? clamp(rawPhenoAge, 10, 120) : chronologicalAge;
  const phenoAgeAccel = phenoAge - chronologicalAge;

  const outOfRangeWarning =
    (input.valuesSi.crp !== undefined && input.valuesSi.crp > 10) ||
    (input.valuesSi.glucose !== undefined && input.valuesSi.glucose > 11) ||
    (input.valuesSi.wbc !== undefined && input.valuesSi.wbc > 15) ||
    (input.valuesSi.rdw !== undefined && input.valuesSi.rdw > 18);

  const coreEvaluations = CORE_KEYS.map((key) => {
    const val =
      key === 'crp'
        ? core.crpMgL
        : (core[key as keyof typeof core] as number);
    return evaluateBiomarker(key, val, sex);
  });

  const hospitalNormalCount = coreEvaluations.filter((e) => e.inHospitalRange).length;
  const suboptimalDespiteNormalCount = coreEvaluations.filter(
    (e) => e.inHospitalRange && e.status === 'normal_suboptimal'
  ).length;

  // Scalar delta partial substitution — zero object clones, mathematically identical to full recomputation
  const contributions: BiomarkerContribution[] = new Array(CORE_KEYS.length);
  for (let i = 0; i < CORE_KEYS.length; i += 1) {
    const key = CORE_KEYS[i];
    const ev = coreEvaluations[i];
    const optTargetSi = getOptimalTargetSi(key, sex);
    let optXb: number;
    if (key === 'crp') {
      const optCrpMgDl = Math.max(crpMgLToMgDl(optTargetSi), 0.005);
      optXb = xb + LEVINE.lnCrpMgDl * (Math.log(optCrpMgDl) - lnCrp);
    } else {
      const currentVal = core[key as keyof typeof core] as number;
      optXb = xb + LEVINE_LINEAR_COEFF[key] * (optTargetSi - currentVal);
    }
    const yearsImpact = rawPhenoAge - phenoAgeFromXb(optXb);
    contributions[i] = {
      key,
      currentSi: ev.valueSi,
      optimalMidSi: optTargetSi,
      yearsImpact: Number.isFinite(yearsImpact) ? yearsImpact : 0,
      status: ev.status,
    };
  }
  contributions.sort((a, b) => b.yearsImpact - a.yearsImpact);

  return {
    chronologicalAge,
    phenoAge,
    rawPhenoAge,
    phenoAgeAccel,
    mortality10Yr,
    xb,
    paceRatio: clamp(phenoAge / chronologicalAge, 0.5, 2.0),
    cohortPercentile: estimateCohortPercentile(phenoAgeAccel),
    tier: classifyTier(phenoAgeAccel, suboptimalDespiteNormalCount),
    outOfRangeWarning,
    clampedDisplay,
    missingCoreKeys,
    isEstimated,
    hospitalNormalCount,
    totalCoreEvaluated: CORE_KEYS.length,
    suboptimalDespiteNormalCount,
    contributions,
    coreEvaluations,
  };
}

/** Exact CKD-EPI 2021 Race-Free Creatinine eGFR (Inker et al., NEJM 2021) */
export function calculateEgfr2021(creatinineUmolL: number, age: number, sex: Sex): number {
  const scrMgDl = Math.max(creatinineUmolToMgDl(toSafePositive(creatinineUmolL, DEFAULT_CORE_SI.creatinine)), 0.1);
  const safeAge = clamp(toSafePositive(age, 35), 18, 100);
  const kappa = sex === 'female' ? 0.7 : 0.9;
  const alpha = sex === 'female' ? -0.241 : -0.302;
  const sexFactor = sex === 'female' ? 1.012 : 1.0;
  const ratio = scrMgDl / kappa;
  return (
    142 *
    Math.pow(Math.min(ratio, 1), alpha) *
    Math.pow(Math.max(ratio, 1), -1.2) *
    Math.pow(0.9938, safeAge) *
    sexFactor
  );
}

/** Simental-Mendía & Guerrero-Romero (2008) TyG Index */
export function calculateTyG(triglyceridesMmolL: number, glucoseMmolL: number): number {
  const tgMgDl = Math.max(tgMmolToMgDl(toSafePositive(triglyceridesMmolL, 1.0)), 1);
  const gluMgDl = Math.max(glucoseMmolToMgDl(toSafePositive(glucoseMmolL, 5.0)), 1);
  return Math.log((tgMgDl * gluMgDl) / 2);
}

/** Matthews et al. (1985) HOMA-IR */
export function calculateHomaIr(glucoseMmolL: number, fastingInsulinPmolL: number): number {
  const gluMgDl = glucoseMmolToMgDl(toSafePositive(glucoseMmolL, 5.0));
  const insUUml = insulinPmolToUUml(toSafePositive(fastingInsulinPmolL, 35));
  return (gluMgDl * insUUml) / 405;
}

/** Sterling et al. (2006) FIB-4 Liver Fibrosis Index */
export function calculateFib4(age: number, ast: number, alt: number, platelets10e9L: number): number {
  const safeAge = clamp(toSafePositive(age, 35), 18, 100);
  const safeAst = Math.max(toSafePositive(ast, 20), 1);
  const safeAlt = Math.max(toSafePositive(alt, 20), 1);
  const safePlt = Math.max(toSafePositive(platelets10e9L, 230), 10);
  return (safeAge * safeAst) / (safePlt * Math.sqrt(safeAlt));
}

export function calculateDerivedIndices(input: LabPanelInput): DerivedIndexResult[] {
  const { age, sex, valuesSi: v } = input;
  const results: DerivedIndexResult[] = [];

  // 1. CKD-EPI 2021 eGFR
  if (v.creatinine !== undefined && v.creatinine > 0) {
    const egfr = calculateEgfr2021(v.creatinine, age, sex);
    const status: BiomarkerStatus =
      egfr >= 90 ? 'optimal' : egfr >= 60 ? 'normal_suboptimal' : 'elevated_risk';
    results.push({
      id: 'egfr',
      nameEn: 'CKD-EPI 2021 eGFR',
      nameZh: '无种族偏差 eGFR',
      value: egfr,
      unit: 'mL/min/1.73m²',
      optimalLabelEn: '≥ 90',
      optimalLabelZh: '≥ 90',
      status,
      citation: 'Inker et al., NEJM (2021)',
      interpretationEn:
        egfr >= 90
          ? 'Strong renal filtration reserve. Consider Cystatin C if high muscle mass.'
          : egfr >= 60
          ? 'Mildly reduced vs longevity peak; review hydration, blood pressure, and Cystatin C.'
          : 'Reduced kidney filtration range — discuss directly with your physician.',
      interpretationZh:
        egfr >= 90
          ? '肾小球滤过储备充沛；高肌量人群可配合胱抑素 C 验证。'
          : egfr >= 60
          ? '较理想峰值略有回落，建议关注饮水、血压与胱抑素 C 复核。'
          : '低于常规肾功能警戒线，建议及时咨询内科医师。',
    });
  }

  // 2. TyG Index
  if (v.triglycerides !== undefined && v.triglycerides > 0 && v.glucose !== undefined && v.glucose > 0) {
    const tyg = calculateTyG(v.triglycerides, v.glucose);
    const status: BiomarkerStatus =
      tyg < 8.0 ? 'optimal' : tyg < 8.5 ? 'normal_suboptimal' : 'elevated_risk';
    results.push({
      id: 'tyg',
      nameEn: 'TyG Index',
      nameZh: 'TyG 胰岛素抵抗指数',
      value: tyg,
      unit: 'index',
      optimalLabelEn: '< 8.0',
      optimalLabelZh: '< 8.0',
      status,
      citation: 'Simental-Mendía et al. (2008)',
      interpretationEn:
        tyg < 8.0
          ? 'Excellent metabolic flexibility and hepatic insulin sensitivity.'
          : tyg < 8.5
          ? 'Early metabolic drift despite likely normal fasting glucose.'
          : 'Elevated insulin resistance proxy — prioritize post-meal movement and carb quality.',
      interpretationZh:
        tyg < 8.0
          ? '代谢灵活性优异，肝脏胰岛素敏感度理想。'
          : tyg < 8.5
          ? '早期代谢偏移信号，常见于空腹血糖尚正常的亚健康人群。'
          : '胰岛素抵抗风险显著升高，建议优先优化餐后运动与碳水结构。',
    });
  }

  // 3. HOMA-IR
  if (v.fastingInsulin !== undefined && v.fastingInsulin > 0 && v.glucose !== undefined && v.glucose > 0) {
    const homa = calculateHomaIr(v.glucose, v.fastingInsulin);
    const status: BiomarkerStatus =
      homa < 1.0 ? 'optimal' : homa < 2.0 ? 'normal_suboptimal' : 'elevated_risk';
    results.push({
      id: 'homa_ir',
      nameEn: 'HOMA-IR',
      nameZh: 'HOMA-IR 稳态模型',
      value: homa,
      unit: 'index',
      optimalLabelEn: '< 1.0',
      optimalLabelZh: '< 1.0',
      status,
      citation: 'Matthews et al., Diabetologia (1985)',
      interpretationEn:
        homa < 1.0
          ? 'Peak cellular insulin sensitivity.'
          : homa < 2.0
          ? 'Moderate sensitivity; room to tighten fasting insulin.'
          : 'Elevated insulin resistance signal requiring targeted metabolic lifestyle review.',
      interpretationZh:
        homa < 1.0
          ? '细胞胰岛素敏感度处于巅峰区间。'
          : homa < 2.0
          ? '处于中等区间，仍有进一步压低空腹胰岛素的空间。'
          : '提示明显胰岛素抵抗倾向，建议系统性干预代谢健康。',
    });
  }

  // 4. Remnant Cholesterol (Varbo 2013)
  if (v.totalCholesterol !== undefined && v.hdl !== undefined && v.ldl !== undefined) {
    const tcMg = cholMmolToMgDl(v.totalCholesterol);
    const hdlMg = cholMmolToMgDl(v.hdl);
    const ldlMg = cholMmolToMgDl(v.ldl);
    const remnantMg = Math.max(0, tcMg - hdlMg - ldlMg);
    const status: BiomarkerStatus =
      remnantMg < 20 ? 'optimal' : remnantMg < 30 ? 'normal_suboptimal' : 'elevated_risk';
    results.push({
      id: 'remnant_c',
      nameEn: 'Remnant Cholesterol',
      nameZh: '残余胆固醇 (Remnant-C)',
      value: remnantMg,
      unit: 'mg/dL',
      optimalLabelEn: '< 20 mg/dL',
      optimalLabelZh: '< 20 mg/dL',
      status,
      citation: 'Varbo et al., JACC (2013)',
      interpretationEn:
        remnantMg < 20
          ? 'Low triglyceride-rich atherogenic remnant burden.'
          : remnantMg < 30
          ? 'Borderline remnant cholesterol associated with mild residual vascular inflammation.'
          : 'Elevated remnant cholesterol driving both inflammation and plaque risk independent of LDL-C.',
      interpretationZh:
        remnantMg < 20
          ? '富含甘油三酯的残余致病颗粒负担较低。'
          : remnantMg < 30
          ? '处于临界区间，存在一定残余血管炎症风险。'
          : '残余胆固醇偏高，可独立于 LDL-C 同步推高炎症与斑块风险。',
    });
  }

  // 5. Non-HDL & ApoB Discordance Check
  if (v.totalCholesterol !== undefined && v.hdl !== undefined) {
    const nonHdlMg = Math.max(0, cholMmolToMgDl(v.totalCholesterol) - cholMmolToMgDl(v.hdl));
    const ldlMg = v.ldl !== undefined ? cholMmolToMgDl(v.ldl) : undefined;
    const apobMg = v.apob !== undefined ? apobGLToMgDl(v.apob) : undefined;

    const discordance =
      ldlMg !== undefined &&
      ldlMg < 100 &&
      ((apobMg !== undefined && apobMg >= 90) || nonHdlMg >= 130);

    const status: BiomarkerStatus =
      nonHdlMg < 100 && !discordance ? 'optimal' : nonHdlMg < 130 ? 'normal_suboptimal' : 'elevated_risk';

    results.push({
      id: 'non_hdl',
      nameEn: 'Non-HDL Cholesterol',
      nameZh: '非 HDL 胆固醇',
      value: nonHdlMg,
      unit: 'mg/dL',
      optimalLabelEn: '< 100 mg/dL',
      optimalLabelZh: '< 100 mg/dL',
      status,
      citation: 'Sniderman et al., JAMA Cardiol (2019)',
      interpretationEn:
        status === 'optimal'
          ? 'Captures all ApoB-carrying lipoproteins within optimal preventive range.'
          : 'Elevated atherogenic cholesterol pool beyond HDL — track alongside ApoB.',
      interpretationZh:
        status === 'optimal'
          ? '涵盖全部致动脉粥样硬化脂蛋白，处于理想预防区间。'
          : '非高密度致病脂蛋白负荷偏高，建议结合 ApoB 追踪。',
      discordanceFlag: discordance,
      discordanceNoteEn: discordance
        ? `Lipid discordance detected: LDL-C appears normal (${ldlMg!.toFixed(0)} mg/dL), but ${
            apobMg !== undefined && apobMg >= 90
              ? `ApoB is ${apobMg.toFixed(0)} mg/dL`
              : `Non-HDL is ${nonHdlMg.toFixed(0)} mg/dL`
          }. Particle count exceeds mass estimate.`
        : undefined,
      discordanceNoteZh: discordance
        ? `检测到血脂背离：LDL-C 看似正常（${ldlMg!.toFixed(0)} mg/dL），但${
            apobMg !== undefined && apobMg >= 90
              ? `ApoB 达 ${apobMg.toFixed(0)} mg/dL`
              : `Non-HDL 达 ${nonHdlMg.toFixed(0)} mg/dL`
          }，实际小而密致病颗粒偏多。`
        : undefined,
    });
  }

  // 6. TG/HDL Ratio (McLaughlin 2003)
  if (v.triglycerides !== undefined && v.hdl !== undefined && v.hdl > 0) {
    const ratio = tgMmolToMgDl(v.triglycerides) / cholMmolToMgDl(v.hdl);
    const status: BiomarkerStatus =
      ratio < 1.5 ? 'optimal' : ratio < 2.5 ? 'normal_suboptimal' : 'elevated_risk';
    results.push({
      id: 'tg_hdl',
      nameEn: 'TG / HDL Ratio',
      nameZh: 'TG / HDL 胰岛素比值',
      value: ratio,
      unit: 'mg/dL ratio',
      optimalLabelEn: '< 1.5',
      optimalLabelZh: '< 1.5',
      status,
      citation: 'McLaughlin et al., Ann Intern Med (2003)',
      interpretationEn:
        ratio < 1.5
          ? 'Strong insulin sensitivity and predominantly large, buoyant LDL pattern.'
          : ratio < 2.5
          ? 'Moderate lipid ratio; tighten refined carbs and boost Zone 2 cardio.'
          : 'Strongly linked to small dense LDL particles and insulin resistance.',
      interpretationZh:
        ratio < 1.5
          ? '胰岛素敏感度良好，脂蛋白颗粒趋向健康大颗粒。'
          : ratio < 2.5
          ? '中等区间，建议进一步优化精制碳水与有氧训练。'
          : '与小而密 LDL 颗粒及胰岛素抵抗高度相关。',
    });
  }

  // 7. FIB-4 Liver Fibrosis Index (Sterling 2006 / AASLD)
  if (v.ast !== undefined && v.alt !== undefined && v.platelets !== undefined && v.alt > 0 && v.platelets > 0) {
    const fib4 = calculateFib4(age, v.ast, v.alt, v.platelets);
    const highCutoff = age > 65 ? 2.0 : 1.3;
    const status: BiomarkerStatus =
      fib4 < highCutoff ? 'optimal' : fib4 < 2.67 ? 'normal_suboptimal' : 'elevated_risk';
    results.push({
      id: 'fib4',
      nameEn: 'FIB-4 Fibrosis Score',
      nameZh: 'FIB-4 肝纤维化评分',
      value: fib4,
      unit: 'index',
      optimalLabelEn: `< ${highCutoff.toFixed(2)}`,
      optimalLabelZh: `< ${highCutoff.toFixed(2)}`,
      status,
      citation: 'Sterling et al., Hepatology (2006)',
      interpretationEn:
        fib4 < highCutoff
          ? 'Low probability of advanced liver fibrosis.'
          : fib4 < 2.67
          ? 'Indeterminate range — consider re-testing rested or asking about FibroScan.'
          : 'Elevated screening score — discuss follow-up imaging with your clinician.',
      interpretationZh:
        fib4 < highCutoff
          ? '晚期肝纤维化筛查风险低。'
          : fib4 < 2.67
          ? '灰区结果，建议避开剧烈运动后复查或咨询 FibroScan。'
          : '筛查风险升高，建议联系医师安排进一步影像评估。',
    });
  }

  // 8. NLR (Fest 2019)
  if (v.neutrophilPct !== undefined && v.lymphocytePct !== undefined && v.lymphocytePct > 0) {
    const nlr = v.neutrophilPct / v.lymphocytePct;
    const status: BiomarkerStatus =
      nlr >= 1.0 && nlr <= 2.1 ? 'optimal' : nlr < 3.0 ? 'normal_suboptimal' : 'elevated_risk';
    results.push({
      id: 'nlr',
      nameEn: 'NLR Immune Ratio',
      nameZh: 'NLR 免疫炎症比值',
      value: nlr,
      unit: 'ratio',
      optimalLabelEn: '1.0 – 2.1',
      optimalLabelZh: '1.0 – 2.1',
      status,
      citation: 'Fest et al., Eur J Epidemiol (2019)',
      interpretationEn:
        status === 'optimal'
          ? 'Balanced innate-to-adaptive immune equilibrium.'
          : nlr < 3.0
          ? 'Mildly elevated inflammatory tone or sympathetic stress.'
          : 'Markedly elevated NLR — confirm outside acute illness.',
      interpretationZh:
        status === 'optimal'
          ? '固有免疫与适应性免疫处于良好平衡态。'
          : nlr < 3.0
          ? '存在轻度炎症或交感压力倾向。'
          : 'NLR 明显升高，请排除急性感染后结合医师复核。',
    });
  }

  // 9. eAG (Nathan 2008)
  if (v.hba1c !== undefined && v.hba1c > 0) {
    const eagMg = Math.max(0, 28.7 * v.hba1c - 46.7);
    const eagMmol = eagMg / 18.018;
    const status: BiomarkerStatus =
      v.hba1c <= 5.3 ? 'optimal' : v.hba1c < 5.7 ? 'normal_suboptimal' : 'elevated_risk';
    results.push({
      id: 'eag',
      nameEn: 'Estimated Avg Glucose (eAG)',
      nameZh: '估算平均血糖 (eAG)',
      value: eagMmol,
      unit: `mmol/L (${eagMg.toFixed(0)} mg/dL)`,
      optimalLabelEn: '≤ 5.8 mmol/L',
      optimalLabelZh: '≤ 5.8 mmol/L',
      status,
      citation: 'Nathan et al., Diabetes Care (2008)',
      interpretationEn:
        status === 'optimal'
          ? 'Low 90-day glycation exposure supporting vascular longevity.'
          : status === 'normal_suboptimal'
          ? 'High-normal average glucose despite passing standard diabetes cutoffs.'
          : 'Elevated 90-day glucose exposure; review metabolic lifestyle and clinician guidance.',
      interpretationZh:
        status === 'optimal'
          ? '过去 90 天糖化暴露较低，有利于血管长期抗衰。'
          : status === 'normal_suboptimal'
          ? '虽未触及糖尿病线，但平均血糖偏高正常值。'
          : '近 90 天血糖暴露升高，建议重点优化代谢并咨询医师。',
    });
  }

  return results;
}

function markerQualityScore(ev: BiomarkerEvaluation, sex: Sex = 'male'): number {
  const def = BIOMARKER_MAP[ev.key];
  const { hospitalRangeSi, optimalRangeSi } = getBiomarkerRanges(ev.key, sex);
  const { min, max } = optimalRangeSi;
  if (ev.status === 'optimal') return 95;
  const dist =
    ev.valueSi < min ? min - ev.valueSi : ev.valueSi > max ? ev.valueSi - max : 0;
  const span = Math.max(hospitalRangeSi.max - hospitalRangeSi.min, 1e-6);
  const penalty = Math.min((dist / span) * 68, 65);
  return clamp(Math.round(92 - penalty), 28, 92);
}

export function calculateSystemScores(evaluations: BiomarkerEvaluation[], sex: Sex = 'male'): SystemScore[] {
  const systems: BiomarkerSystem[] = [
    'metabolic',
    'inflammatory',
    'cardiovascular',
    'hematologic',
    'hepatorenal',
  ];

  return systems.map((sys) => {
    const items = evaluations.filter((e) => BIOMARKER_MAP[e.key].system === sys);
    const score =
      items.length === 0
        ? 78
        : Math.round(items.reduce((sum, item) => sum + markerQualityScore(item, sex), 0) / items.length);
    return {
      system: sys,
      labelEn: SYSTEM_META[sys].labelEn,
      labelZh: SYSTEM_META[sys].labelZh,
      score,
      markersCount: items.length,
    };
  });
}

export function generateProtocol(
  phenoAge: PhenoAgeResult,
  evaluations: BiomarkerEvaluation[],
  derivedIndices: DerivedIndexResult[]
): ProtocolRecommendation[] {
  const recs: ProtocolRecommendation[] = [];
  const evMap = new Map(evaluations.map((e) => [e.key, e]));
  const idxMap = new Map(derivedIndices.map((d) => [d.id, d]));

  const glucoseImpact = phenoAge.contributions.find((c) => c.key === 'glucose')?.yearsImpact ?? 0;
  const crpImpact = phenoAge.contributions.find((c) => c.key === 'crp')?.yearsImpact ?? 0;
  const rdwImpact = phenoAge.contributions.find((c) => c.key === 'rdw')?.yearsImpact ?? 0;
  const albImpact = phenoAge.contributions.find((c) => c.key === 'albumin')?.yearsImpact ?? 0;

  // 1. Metabolic / Glycation
  if (
    glucoseImpact > 0.35 ||
    (idxMap.get('tyg') && idxMap.get('tyg')!.status !== 'optimal') ||
    (evMap.get('hba1c') && evMap.get('hba1c')!.status !== 'optimal')
  ) {
    recs.push({
      id: 'metabolic_reset',
      priority: 1,
      system: 'metabolic',
      grade: 'A',
      titleEn: 'Flatten Glycation Spikes & Restore Insulin Sensitivity',
      titleZh: '压平餐后血糖峰，重塑胰岛素敏感性',
      triggerEn: `Fasting glucose accounts for +${Math.max(0, glucoseImpact).toFixed(1)} yrs of your PhenoAge gap.`,
      triggerZh: `空腹血糖当前贡献约 +${Math.max(0, glucoseImpact).toFixed(1)} 岁生物年龄差值。`,
      actionEn:
        'Walk briskly 15 min after lunch & dinner; eat vegetables + protein before starches; close eating window 3 hrs before sleep; 2–3× weekly progressive strength training.',
      actionZh:
        '午/晚餐后快走 15 分钟；严格按「蔬菜 → 蛋白 → 主食」顺序进餐；睡前 3 小时停止进食；每周 2–3 次力量训练扩增肌糖原储备。',
      retestEn: 'Re-test Fasting Glucose, HbA1c, Triglycerides, and Fasting Insulin at Week 12.',
      retestZh: '第 12 周复查：空腹血糖、糖化血红蛋白、甘油三酯与空腹胰岛素。',
      citation: 'Diabetes Prevention Program (NEJM 2002); DiPietro et al. (Diabetes Care 2013)',
      estimatedYearsGain: Number(Math.max(0.6, Math.min(glucoseImpact, 3.2)).toFixed(1)),
    });
  }

  // 2. Inflammatory load
  if (
    crpImpact > 0.25 ||
    (idxMap.get('nlr') && idxMap.get('nlr')!.status !== 'optimal') ||
    (evMap.get('wbc') && evMap.get('wbc')!.status !== 'optimal')
  ) {
    recs.push({
      id: 'inflammation_dampen',
      priority: 2,
      system: 'inflammatory',
      grade: 'A',
      titleEn: 'Lower Systemic Inflammaging Toward hs-CRP < 0.6 mg/L',
      titleZh: '压制低度慢性炎症，冲刺 hs-CRP < 0.6 mg/L',
      triggerEn: `hs-CRP adds ~+${Math.max(0, crpImpact).toFixed(1)} yrs relative to optimal longevity peers.`,
      triggerZh: `超敏 CRP 当前造成约 +${Math.max(0, crpImpact).toFixed(1)} 岁生物年龄负担。`,
      actionEn:
        'Lock in 7.5–8.5 hrs consistent sleep; screen for hidden gum/dental inflammation; reach 30g/day fiber + 1–2g/day EPA/DHA; pause heavy eccentric workouts 48 hrs before re-test.',
      actionZh:
        '稳定每晚 7.5–8.5 小时睡眠节律；排查牙周炎等隐匿感染灶；保证每日 30g 膳食纤维及适量 EPA/DHA；抽血前 48 小时避开力竭训练。',
      retestEn: 'Re-test hs-CRP and CBC differential (WBC, Lymph%, Neut%) in 8–12 weeks.',
      retestZh: '8–12 周后复查：hs-CRP 与血常规五分类（WBC、LYMPH%、NEUT%）。',
      citation: 'Ridker et al. (NEJM 2017); Calder et al. (Nutrients 2020)',
      estimatedYearsGain: Number(Math.max(0.4, Math.min(crpImpact, 2.5)).toFixed(1)),
    });
  }

  // 3. Hematologic / RDW
  if (rdwImpact > 0.35 || (evMap.get('mcv') && evMap.get('mcv')!.status !== 'optimal')) {
    recs.push({
      id: 'hematologic_precision',
      priority: 3,
      system: 'hematologic',
      grade: 'B',
      titleEn: 'Optimize Erythrocyte Turnover & Micronutrient Reserve',
      titleZh: '优化红细胞更新动力学与微量营养素储备',
      triggerEn: `RDW contributes +${Math.max(0, rdwImpact).toFixed(1)} yrs — the steepest slope in Levine PhenoAge.`,
      triggerZh: `RDW 贡献约 +${Math.max(0, rdwImpact).toFixed(1)} 岁，是 Levine 公式斜率最陡的血液指标。`,
      actionEn:
        'Check ferritin, vitamin B12, and folate before targeted supplementation; minimize alcohol; build 150–180 min/wk Zone 2 aerobic capacity.',
      actionZh:
        '补充前先查铁蛋白、维生素 B12 与叶酸；严格控制酒精摄入；每周累计 150–180 分钟二区有氧耐力训练。',
      retestEn: 'Re-test CBC (RDW, MCV) + Ferritin/B12/Folate at Month 4 (red-cell lifespan ~120d).',
      retestZh: '第 4 个月（红细胞更新周期约 120 天）复查：RDW、MCV、铁蛋白与 B12/叶酸。',
      citation: 'Patel et al. (Arch Intern Med 2009); Levine et al. (Aging 2018)',
      estimatedYearsGain: Number(Math.max(0.5, Math.min(rdwImpact, 2.8)).toFixed(1)),
    });
  }

  // 4. Cardiovascular / ApoB / Remnant-C
  const nonHdl = idxMap.get('non_hdl');
  const remnant = idxMap.get('remnant_c');
  if (
    nonHdl?.discordanceFlag ||
    (nonHdl && nonHdl.status !== 'optimal') ||
    (remnant && remnant.status !== 'optimal') ||
    (evMap.get('apob') && evMap.get('apob')!.status !== 'optimal')
  ) {
    recs.push({
      id: 'lipid_particle_clearance',
      priority: 4,
      system: 'cardiovascular',
      grade: 'A',
      titleEn: 'Clear Atherogenic Lipoprotein Burden (ApoB & Remnant-C)',
      titleZh: '降低致动脉粥样硬化颗粒负荷（ApoB 与残余胆固醇）',
      triggerEn: nonHdl?.discordanceFlag
        ? 'Detected ApoB/Non-HDL discordance behind a normal-looking LDL-C.'
        : 'Atherogenic lipid pool sits above preventive longevity targets.',
      triggerZh: nonHdl?.discordanceFlag
        ? '检测到「LDL-C 看似正常但 ApoB / Non-HDL 偏高」的隐性背离。'
        : '致斑块脂蛋白负荷高于长寿预防最优区间。',
      actionEn:
        'Add 10–15g/day soluble viscous fiber (psyllium/oats); replace excess saturated fat with extra-virgin olive oil & nuts; consider one-time Lp(a) screen with your physician.',
      actionZh:
        '每日新增 10–15g 水溶性膳食纤维（车前子壳/燕麦）；用橄榄油与坚果替代过量饱和脂肪；建议加测一次 Lp(a) 建立终身基线。',
      retestEn: 'Re-test full lipid panel + ApoB at Week 12.',
      retestZh: '第 12 周复查：血脂四项 + 载脂蛋白 B (ApoB)。',
      citation: 'Sniderman et al. (JAMA Cardiol 2019); ESC/EAS Guidelines (2019)',
      estimatedYearsGain: 0.7,
    });
  }

  // 5. Hepatorenal / Albumin / FIB-4
  if (albImpact > 0.25 || (idxMap.get('fib4') && idxMap.get('fib4')!.status !== 'optimal')) {
    recs.push({
      id: 'hepatorenal_reserve',
      priority: 5,
      system: 'hepatorenal',
      grade: 'B',
      titleEn: 'Strengthen Hepatorenal Reserve & Lean Protein Synthesis',
      titleZh: '夯实肝肾储备与优质蛋白合成代谢',
      triggerEn: `Albumin & organ markers indicate +${Math.max(0.2, albImpact).toFixed(1)} yrs of recoverable reserve.`,
      triggerZh: `白蛋白与肝肾指标显示约有 +${Math.max(0.2, albImpact).toFixed(1)} 岁可回收储备空间。`,
      actionEn:
        'Target 1.2–1.6 g/kg/day whole-food protein (if eGFR ≥ 60); cut fructose drinks; hydrate evenly; avoid unnecessary chronic NSAIDs.',
      actionZh:
        '在肾功能良好前提下维持每日 1.2–1.6 g/kg 优质蛋白；远离高果糖饮料；规律饮水并避免滥用止痛消炎药。',
      retestEn: 'Re-test CMP (Albumin, Creatinine, AST, ALT, ALP) + Cystatin C if needed.',
      retestZh: '复查肝肾生化（白蛋白、肌酐、AST、ALT、ALP），必要时加测胱抑素 C。',
      citation: 'AASLD MASLD Guideline (2023); Inker et al. (NEJM 2021)',
      estimatedYearsGain: Number(Math.max(0.3, Math.min(albImpact, 1.8)).toFixed(1)),
    });
  }

  // Always include a maintenance card for elite users so the section stays rewarding
  if (recs.length === 0) {
    recs.push({
      id: 'longevity_maintenance',
      priority: 1,
      system: 'metabolic',
      grade: 'A',
      titleEn: 'Maintain Elite Longevity Velocity & Annual Drift Guardrails',
      titleZh: '巩固顶尖长寿速率，建立年度防漂移护城河',
      triggerEn: 'Your current panel already sits inside peer-reviewed longevity optimal zones.',
      triggerZh: '您当前的核心指标整体处于顶刊长寿最优区间。',
      actionEn:
        'Preserve 180 min/wk Zone 2 + 1 HIIT session + 2–3× resistance training; track blood draws every 6–12 months to catch silent upward drift early.',
      actionZh:
        '保持每周 180 分钟二区有氧 + 1 次高强度间歇 + 2–3 次抗阻训练；每 6–12 个月复测一次，提前捕捉指标隐性上移。',
      retestEn: 'Next panel recommended in 6–12 months (add ApoB, Lp(a), Cystatin C if not yet measured).',
      retestZh: '建议 6–12 个月后复查（如尚未检测，可增补 ApoB、Lp(a) 与胱抑素 C）。',
      citation: 'Levine et al. (Aging 2018); Mandsager et al. (JAMA Netw Open 2018)',
      estimatedYearsGain: 0.5,
    });
  }

  return recs.sort((a, b) => a.priority - b.priority).slice(0, 5);
}

export function buildClinicalReport(input: LabPanelInput): ClinicalReport {
  const phenoAge = calculatePhenoAge(input);
  const evaluations: BiomarkerEvaluation[] = Object.entries(input.valuesSi)
    .filter(([k, val]) => k in BIOMARKER_MAP && typeof val === 'number' && Number.isFinite(val))
    .map(([k, val]) => evaluateBiomarker(k as BiomarkerKey, val as number, input.sex));

  const derivedIndices = calculateDerivedIndices(input);
  const systemScores = calculateSystemScores(evaluations, input.sex);
  const protocol = generateProtocol(phenoAge, evaluations, derivedIndices);
  const apobDiscordance = derivedIndices.some((d) => d.discordanceFlag);

  const topLever = phenoAge.contributions[0];
  const topDef = topLever ? BIOMARKER_MAP[topLever.key] : BIOMARKER_MAP.glucose;

  const doctorQuestionsEn = [
    `My ${topDef.nameEn} is within standard hospital bounds, yet it represents my largest biological-age driver (+${Math.max(0, topLever?.yearsImpact ?? 0).toFixed(1)} yrs). What preventive target do you recommend for my personal risk profile?`,
    apobDiscordance
      ? 'My panel shows possible discordance between LDL-C and Non-HDL/ApoB. Could we order a direct ApoB and one-time Lp(a) test?'
      : 'Would adding ApoB, Fasting Insulin, and hs-CRP to my next routine annual draw help clarify my early cardiometabolic risk?',
    'Before my next blood test, should we also confirm kidney reserve with Cystatin C given my age, exercise level, and muscle mass?',
  ];

  const doctorQuestionsZh = [
    `我的「${topDef.nameZh}」虽在常规医院参考范围内，但在生物年龄模型中影响最大（约 +${Math.max(0, topLever?.yearsImpact ?? 0).toFixed(1)} 岁）。结合我的个人风险，您建议更积极的预防目标是多少？`,
    apobDiscordance
      ? '报告提示 LDL-C 与 Non-HDL/ApoB 可能存在血脂背离。下次是否适合加测直接 ApoB 以及一次终身基线 Lp(a)？'
      : '下次常规体检时，是否建议增加 ApoB、空腹胰岛素与超敏 CRP，以便更早识别代谢与心血管风险？',
    '结合我的年龄、运动量与肌肉量，下次是否有必要配合胱抑素 C（Cystatin C）交叉评估真实肾小球滤过功能？',
  ];

  return {
    phenoAge,
    evaluations,
    derivedIndices,
    systemScores,
    protocol,
    doctorQuestionsEn,
    doctorQuestionsZh,
    apobDiscordance,
  };
}
