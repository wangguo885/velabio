import type { ClinicalReport, Locale, LongevityTier, ShareScorecardPayload } from './types';
import { clamp } from './units';

const VALID_TIERS = new Set<LongevityTier>([
  'elite_longevity',
  'biological_youth',
  'on_track',
  'hidden_gap',
  'accelerated_aging',
]);

/**
 * Encodes ONLY non-PII summary scores into URL query parameters (P2 guardrail).
 * Raw blood biomarkers (glucose, crp, albumin, etc.) NEVER leave the device.
 */
export function buildShareQueryParams(report: ClinicalReport, lang: Locale): string {
  const bySys = new Map(report.systemScores.map((s) => [s.system, s.score]));
  const params = new URLSearchParams({
    age: Math.round(report.phenoAge.chronologicalAge).toString(),
    bio: report.phenoAge.phenoAge.toFixed(1),
    tier: report.phenoAge.tier,
    m: Math.round(bySys.get('metabolic') ?? 80).toString(),
    i: Math.round(bySys.get('inflammatory') ?? 80).toString(),
    c: Math.round(bySys.get('cardiovascular') ?? 80).toString(),
    h: Math.round(bySys.get('hematologic') ?? 80).toString(),
    r: Math.round(bySys.get('hepatorenal') ?? 80).toString(),
    lang,
  });
  return params.toString();
}

function safeInt(val: string | string[] | undefined, fallback: number, min: number, max: number): number {
  const str = Array.isArray(val) ? val[0] : val;
  if (!str) return fallback;
  const n = Number.parseFloat(str);
  if (!Number.isFinite(n)) return fallback;
  return clamp(Math.round(n), min, max);
}

function safeFloat(val: string | string[] | undefined, fallback: number, min: number, max: number): number {
  const str = Array.isArray(val) ? val[0] : val;
  if (!str) return fallback;
  const n = Number.parseFloat(str);
  if (!Number.isFinite(n)) return fallback;
  return Number(clamp(n, min, max).toFixed(1));
}

export function decodeSharePayload(
  searchParams: Record<string, string | string[] | undefined>
): ShareScorecardPayload {
  const age = safeInt(searchParams.age, 34, 18, 100);
  const bio = safeFloat(searchParams.bio, 28.4, 10, 120);
  const delta = Number((bio - age).toFixed(1));

  const rawTier = Array.isArray(searchParams.tier) ? searchParams.tier[0] : searchParams.tier;
  const tier: LongevityTier =
    rawTier && VALID_TIERS.has(rawTier as LongevityTier)
      ? (rawTier as LongevityTier)
      : delta <= -5
      ? 'elite_longevity'
      : delta <= -1.5
      ? 'biological_youth'
      : delta <= 1
      ? 'on_track'
      : delta <= 4
      ? 'hidden_gap'
      : 'accelerated_aging';

  const rawLang = Array.isArray(searchParams.lang) ? searchParams.lang[0] : searchParams.lang;
  const lang: Locale = rawLang === 'zh' ? 'zh' : 'en';

  return {
    age,
    bio,
    delta,
    tier,
    lang,
    scores: {
      m: safeInt(searchParams.m, 88, 1, 100),
      i: safeInt(searchParams.i, 91, 1, 100),
      c: safeInt(searchParams.c, 85, 1, 100),
      h: safeInt(searchParams.h, 89, 1, 100),
      r: safeInt(searchParams.r, 90, 1, 100),
    },
  };
}

export function getTierLabel(tier: LongevityTier, lang: Locale): string {
  const map: Record<LongevityTier, { en: string; zh: string }> = {
    elite_longevity: { en: 'Elite Longevity', zh: '顶尖抗衰状态' },
    biological_youth: { en: 'Biological Youth', zh: '生理年轻态' },
    on_track: { en: 'On Track', zh: '稳态平衡' },
    hidden_gap: { en: 'Hidden Aging Gap', zh: '隐性长寿缺口' },
    accelerated_aging: { en: 'Accelerated Aging', zh: '加速衰老预警' },
  };
  return map[tier][lang];
}
