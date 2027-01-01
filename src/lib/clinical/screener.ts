import type { BiomarkerKey, Sex } from './types';
import { clamp } from './units';

export type SleepHabit = 'regular' | 'occasional_late' | 'chronic_late';
export type ExerciseHabit = 'active' | 'light' | 'sedentary';
export type DietHabit = 'clean' | 'takeout' | 'high_sugar_late';
export type StressHabit = 'energetic' | 'afternoon_slump' | 'chronic_fatigue';

export interface QuickScreenerInput {
  age: number;
  sex: Sex;
  sleep: SleepHabit;
  exercise: ExerciseHabit;
  diet: DietHabit;
  stress: StressHabit;
}

export interface PriorityLabSuggestion {
  key: BiomarkerKey;
  reasonZh: string;
  reasonEn: string;
}

export interface QuickScreenerResult {
  vitalityScore: number; // 0..100
  estimatedGapMin: number;
  estimatedGapMax: number;
  tierLabelZh: string;
  tierLabelEn: string;
  priorityLabs: PriorityLabSuggestion[];
}

export const BIOMARKER_SHEET_HINTS: Record<BiomarkerKey, { zh: string; en: string }> = {
  albumin: { zh: '肝功能页 · ALB', en: 'CMP · Albumin' },
  creatinine: { zh: '肾功能页 · CREA / Cr', en: 'CMP · Creatinine' },
  glucose: { zh: '生化/血糖页 · GLU', en: 'CMP · Glucose' },
  crp: { zh: '炎症专项 · hs-CRP', en: 'Inflammation · hs-CRP' },
  lymphocytePct: { zh: '血常规页 · LYMPH%', en: 'CBC · Lymph%' },
  mcv: { zh: '血常规页 · MCV', en: 'CBC · MCV' },
  rdw: { zh: '血常规页 · RDW-CV', en: 'CBC · RDW' },
  alp: { zh: '肝功能页 · ALP / AKP', en: 'CMP · ALP' },
  wbc: { zh: '血常规页 · WBC', en: 'CBC · WBC' },
  triglycerides: { zh: '血脂四项 · TG', en: 'Lipids · TG' },
  hdl: { zh: '血脂四项 · HDL-C', en: 'Lipids · HDL' },
  ldl: { zh: '血脂四项 · LDL-C', en: 'Lipids · LDL' },
  totalCholesterol: { zh: '血脂四项 · TC', en: 'Lipids · Total Chol' },
  apob: { zh: '血脂进阶 · ApoB', en: 'Lipids · ApoB' },
  hba1c: { zh: '糖代谢专项 · HbA1c', en: 'Metabolic · A1c' },
  fastingInsulin: { zh: '糖代谢专项 · INS', en: 'Metabolic · Insulin' },
  ast: { zh: '肝功能页 · AST / 谷草', en: 'CMP · AST' },
  alt: { zh: '肝功能页 · ALT / 谷丙', en: 'CMP · ALT' },
  platelets: { zh: '血常规页 · PLT', en: 'CBC · Platelets' },
  neutrophilPct: { zh: '血常规页 · NEUT%', en: 'CBC · Neut%' },
};

/**
 * Epidemiology-grounded 30-second lifestyle risk screener (NO blood labs required).
 * Inspired by AHA Life's Essential 8 (2022), Windred et al. (SLEEP 2024), and
 * Mandsager et al. (JAMA Netw Open 2018).
 * Explicitly returns a transparent RISK RANGE — never pretends to be Levine blood PhenoAge (P1).
 */
export function evaluateQuickScreener(input: QuickScreenerInput): QuickScreenerResult {
  const safeAge = Number.isFinite(input.age) && input.age > 0 ? clamp(input.age, 18, 95) : 32;
  const ageFactor = safeAge >= 45 ? 1.15 : safeAge >= 35 ? 1.0 : 0.85;

  const sleepScore = input.sleep === 'regular' ? 25 : input.sleep === 'occasional_late' ? 14 : 4;
  const exerciseScore = input.exercise === 'active' ? 25 : input.exercise === 'light' ? 15 : 5;
  const dietScore = input.diet === 'clean' ? 25 : input.diet === 'takeout' ? 14 : 4;
  const stressScore = input.stress === 'energetic' ? 25 : input.stress === 'afternoon_slump' ? 14 : 5;

  const vitalityScore = clamp(Math.round(sleepScore + exerciseScore + dietScore + stressScore), 10, 100);

  // Neutral baseline around 76 points -> 0 yrs lifestyle drift
  const rawCenter = ((76 - vitalityScore) / 14) * ageFactor;
  const estimatedGapMin = Number((rawCenter - 1.1).toFixed(1));
  const estimatedGapMax = Number((rawCenter + 1.1).toFixed(1));

  let tierLabelZh = '低风险 · 活力充沛';
  let tierLabelEn = 'Low Risk • Strong Reserve';
  if (vitalityScore < 45) {
    tierLabelZh = '高压力 · 强烈建议查血检';
    tierLabelEn = 'Elevated Drift • Labs Advised';
  } else if (vitalityScore < 72) {
    tierLabelZh = '隐性消耗 · 建议重点复核';
    tierLabelEn = 'Hidden Strain • Worth Checking';
  } else if (vitalityScore >= 88) {
    tierLabelZh = '抗衰标杆 · 保持节奏';
    tierLabelEn = 'Elite Rhythm • Keep Going';
  }

  const labScores = new Map<BiomarkerKey, PriorityLabSuggestion>();
  const pushLab = (key: BiomarkerKey, reasonZh: string, reasonEn: string) => {
    if (!labScores.has(key)) labScores.set(key, { key, reasonZh, reasonEn });
  };

  if (input.diet !== 'clean') {
    pushLab('glucose', '外卖/高糖夜宵最先推高空腹血糖与糖化压力', 'Refined carbs and late meals drive early fasting glucose drift');
    pushLab('triglycerides', '配合血糖可算出隐蔽的 TyG 胰岛素抵抗指数', 'Pairs with glucose to compute the TyG insulin resistance index');
  }
  if (input.sleep !== 'regular' || input.stress !== 'energetic') {
    pushLab('crp', '熬夜与慢性疲劳最易拉高隐性低度炎症（hs-CRP）', 'Sleep debt and chronic stress directly elevate low-grade hs-CRP');
  }
  if (input.exercise === 'sedentary') {
    pushLab('apob', '久坐人群容易出现「LDL正常但 ApoB 偏高」的血脂背离', 'Low aerobic base raises ApoB particle burden behind normal LDL-C');
    pushLab('hba1c', '久坐会削弱肌肉吸糖能力，建议盯紧 90 天平均血糖', 'Reduced muscle mass flattens insulin-independent glucose clearance');
  }
  if (input.stress === 'chronic_fatigue') {
    pushLab('rdw', '长期精力透支常伴随造血氧化应激与 RDW 上移', 'Persistent fatigue tracks micronutrient gaps and elevated RDW');
  }

  // Always fill up to 3 high-value core labs
  pushLab('rdw', 'Levine 衰老公式斜率最陡的血常规隐藏指标', 'Steepest coefficient inside Levine PhenoAge on any routine CBC');
  pushLab('glucose', '最值得优先压进 4.2–4.95 mmol/L 的抗衰核心杠杆', 'Highest-leverage metabolic marker in longevity epidemiology');
  pushLab('crp', '评估血管「炎性衰老」速度的金标准项目', 'Gold-standard marker of vascular & systemic inflammaging');

  return {
    vitalityScore,
    estimatedGapMin,
    estimatedGapMax,
    tierLabelZh,
    tierLabelEn,
    priorityLabs: Array.from(labScores.values()).slice(0, 3),
  };
}
