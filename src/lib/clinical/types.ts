export type UnitSystem = 'SI' | 'US';
export type Sex = 'male' | 'female';
export type Locale = 'zh' | 'en';

export type BiomarkerSystem =
  | 'metabolic'
  | 'inflammatory'
  | 'cardiovascular'
  | 'hematologic'
  | 'hepatorenal';

export type BiomarkerKey =
  // 9 Core Levine PhenoAge Biomarkers
  | 'albumin'
  | 'creatinine'
  | 'glucose'
  | 'crp'
  | 'lymphocytePct'
  | 'mcv'
  | 'rdw'
  | 'alp'
  | 'wbc'
  // 11 Extended Longevity & Metabolic Biomarkers
  | 'triglycerides'
  | 'hdl'
  | 'ldl'
  | 'totalCholesterol'
  | 'apob'
  | 'hba1c'
  | 'fastingInsulin'
  | 'ast'
  | 'alt'
  | 'platelets'
  | 'neutrophilPct';

export type BiomarkerStatus = 'optimal' | 'normal_suboptimal' | 'elevated_risk';

export interface RangePair {
  min: number;
  max: number;
}

export interface BiomarkerDefinition {
  key: BiomarkerKey;
  core: boolean;
  system: BiomarkerSystem;
  abbr: string;
  nameEn: string;
  nameZh: string;
  siUnit: string;
  usUnit: string;
  /** Factor to multiply US value to obtain SI value (e.g. glucose: 0.0555) */
  usToSi: number;
  decimalsSi: number;
  decimalsUs: number;
  /** Stored internally in SI units */
  hospitalRangeSi: RangePair;
  optimalRangeSi: RangePair;
  femaleHospitalRangeSi?: RangePair;
  femaleOptimalRangeSi?: RangePair;
  /** Slider & validation bounds in SI units */
  sliderMinSi: number;
  sliderMaxSi: number;
  sliderStepSi: number;
  /** Lower-is-better, higher-is-better, or U-shaped optimal */
  direction: 'lower_better' | 'higher_better' | 'optimal_band';
  summaryEn: string;
  summaryZh: string;
  citation: string;
}

export type BiomarkerValuesSi = Partial<Record<BiomarkerKey, number>>;

export interface CorePhenoAgeValuesSi {
  albumin: number; // g/L
  creatinine: number; // µmol/L
  glucose: number; // mmol/L
  crp: number; // mg/L (converted internally to mg/dL via / 10)
  lymphocytePct: number; // %
  mcv: number; // fL
  rdw: number; // %
  alp: number; // U/L
  wbc: number; // 10^9/L
}

export interface LabPanelInput {
  age: number;
  sex: Sex;
  valuesSi: BiomarkerValuesSi;
}

export interface SavedLabEntry {
  id: string;
  date: string; // YYYY-MM-DD
  label: string;
  age: number;
  sex: Sex;
  valuesSi: BiomarkerValuesSi;
  phenoAge?: number;
  accel?: number;
}

export interface BiomarkerContribution {
  key: BiomarkerKey;
  currentSi: number;
  optimalMidSi: number;
  /** Positive = adds biological years (worse); Negative = shaves biological years (better) */
  yearsImpact: number;
  status: BiomarkerStatus;
}

export interface BiomarkerEvaluation {
  key: BiomarkerKey;
  valueSi: number;
  status: BiomarkerStatus;
  inHospitalRange: boolean;
  inOptimalRange: boolean;
  /** 0..100 normalized position along bar bounds */
  positionPct: number;
}

export type LongevityTier =
  | 'elite_longevity'
  | 'biological_youth'
  | 'on_track'
  | 'hidden_gap'
  | 'accelerated_aging';

export interface PhenoAgeResult {
  chronologicalAge: number;
  phenoAge: number;
  rawPhenoAge: number;
  phenoAgeAccel: number; // phenoAge - chronologicalAge
  mortality10Yr: number; // 0..1
  xb: number;
  paceRatio: number; // e.g. 0.88x
  cohortPercentile: number; // 1..99 (higher = younger/healthier than peers)
  tier: LongevityTier;
  outOfRangeWarning: boolean;
  clampedDisplay: boolean;
  missingCoreKeys: BiomarkerKey[];
  isEstimated: boolean;
  hospitalNormalCount: number;
  totalCoreEvaluated: number;
  suboptimalDespiteNormalCount: number;
  contributions: BiomarkerContribution[];
  coreEvaluations: BiomarkerEvaluation[];
}

export interface DerivedIndexResult {
  id:
    | 'egfr'
    | 'tyg'
    | 'homa_ir'
    | 'remnant_c'
    | 'non_hdl'
    | 'tg_hdl'
    | 'fib4'
    | 'nlr'
    | 'eag';
  nameEn: string;
  nameZh: string;
  value: number;
  unit: string;
  optimalLabelEn: string;
  optimalLabelZh: string;
  status: BiomarkerStatus;
  citation: string;
  interpretationEn: string;
  interpretationZh: string;
  discordanceFlag?: boolean;
  discordanceNoteEn?: string;
  discordanceNoteZh?: string;
}

export interface SystemScore {
  system: BiomarkerSystem;
  labelEn: string;
  labelZh: string;
  score: number; // 0..100
  markersCount: number;
}

export interface ProtocolRecommendation {
  id: string;
  priority: number;
  system: BiomarkerSystem;
  grade: 'A' | 'B';
  titleEn: string;
  titleZh: string;
  triggerEn: string;
  triggerZh: string;
  actionEn: string;
  actionZh: string;
  retestEn: string;
  retestZh: string;
  citation: string;
  estimatedYearsGain: number;
}

export interface ClinicalReport {
  phenoAge: PhenoAgeResult;
  evaluations: BiomarkerEvaluation[];
  derivedIndices: DerivedIndexResult[];
  systemScores: SystemScore[];
  protocol: ProtocolRecommendation[];
  doctorQuestionsEn: string[];
  doctorQuestionsZh: string[];
  apobDiscordance: boolean;
}

export interface ParsedLabField {
  key: BiomarkerKey;
  rawValue: number;
  detectedUnit: string;
  valueSi: number;
  confidence: 'high' | 'medium';
  sourceLine: string;
  autoUnitNote?: string;
  belowLimit?: boolean;
}

export interface ParseLabResult {
  fields: ParsedLabField[];
  unmatchedCount: number;
}

export interface BiomarkerGuide {
  slug: string;
  key?: BiomarkerKey;
  indexId?: DerivedIndexResult['id'];
  titleEn: string;
  titleZh: string;
  shortLabel: string;
  metaDescriptionEn: string;
  formulaDisplay: string;
  hospitalNormalEn: string;
  hospitalNormalZh: string;
  longevityOptimalEn: string;
  longevityOptimalZh: string;
  whyItMattersEn: string;
  whyItMattersZh: string;
  interventionsEn: string[];
  interventionsZh: string[];
  faqs: Array<{ q: string; a: string }>;
  citations: string[];
}

export interface BiomarkerGuideSummary {
  slug: string;
  shortLabel: string;
  titleEn: string;
  titleZh: string;
  metaDescriptionEn: string;
  whyItMattersZh: string;
  hospitalNormalEn: string;
  hospitalNormalZh: string;
  longevityOptimalEn: string;
  longevityOptimalZh: string;
}

export interface ShareScorecardPayload {
  age: number;
  bio: number;
  delta: number;
  tier: LongevityTier;
  lang: Locale;
  scores: {
    m: number; // metabolic
    i: number; // inflammatory
    c: number; // cardiovascular
    h: number; // hematologic
    r: number; // hepatorenal
  };
}
