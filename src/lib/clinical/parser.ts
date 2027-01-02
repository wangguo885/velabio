import type { BiomarkerKey, ParseLabResult, ParsedLabField, UnitSystem } from './types';
import { usToSi } from './units';

interface AliasRule {
  key: BiomarkerKey;
  patterns: RegExp[];
  detectUnit: (rawVal: number, unitText: string, preferred: UnitSystem) => {
    valueSi: number;
    detectedUnit: string;
    note?: string;
  };
}

const CMP_CAPTURE = '([<≤＜]\\s*)?';
const NUM_CAPTURE = '((?:\\d{1,3}(?:,\\d{3})+)|\\d+(?:\\.\\d+)?)';
const UNIT_CAPTURE = '\\s*(mmol\\/l|mg\\/dl|g\\/dl|g\\/l|umol\\/l|µmol\\/l|μmol\\/l|mg\\/l|u\\/l|iu\\/l|fl|%|10\\^9\\/l|10\\^3\\/ul|10\\^3\\/µl|x10e9\\/l|k\\/ul|\\/ul|\\/µl|pmol\\/l|miu\\/l|mu\\/l|uiu\\/ml|µiu\\/ml|μiu\\/ml|uu\\/ml|µu\\/ml|μu\\/ml)?';

// Pre-compiled module-scope regexes (eliminates per-line/per-rule RegExp allocation)
const LINE_SPLIT_REGEX = /[\r\n;；]+/;
const HAS_DIGIT_REGEX = /[0-9]/;
const COLON_REGEX = /[：]/g;
const LPAREN_REGEX = /[（]/g;
const RPAREN_REGEX = /[）]/g;
const FLAG_SYMBOLS_REGEX = /[↑↓⬆⬇\*]/g;
const INLINE_REF_RANGE_REGEX = /\(\s*\d+(?:\.\d+)?\s*[-~～—]\s*\d+(?:\.\d+)?\s*[^)]*\)/g;
const WHITESPACE_REGEX = /\s+/g;
const NON_TC_LIPID_REGEX = /hdl|ldl|高密度|低密度/i;
const RDW_SD_REGEX = /rdw[\s-]*sd/i;
const VALUE_REGEX = new RegExp(`^[^0-9<≤＜]{0,28}${CMP_CAPTURE}${NUM_CAPTURE}${UNIT_CAPTURE}`, 'i');

function cleanLine(line: string): string {
  return line
    .replace(COLON_REGEX, ':')
    .replace(LPAREN_REGEX, '(')
    .replace(RPAREN_REGEX, ')')
    .replace(FLAG_SYMBOLS_REGEX, ' ')
    // Strip inline parenthesized reference ranges so they aren't parsed as results (e.g. GLU (3.9-6.1) 5.4)
    .replace(INLINE_REF_RANGE_REGEX, ' ')
    .replace(WHITESPACE_REGEX, ' ')
    .trim();
}

const ALIAS_RULES: AliasRule[] = [
  {
    key: 'albumin',
    patterns: [/(?:血清)?白蛋白|\balbumin\b|\balb\b/i],
    detectUnit: (val, u, pref) => {
      if (u.includes('g/dl') || (!u && (pref === 'US' || val < 10))) {
        return {
          valueSi: usToSi('albumin', val),
          detectedUnit: 'g/dL',
          note: `${val} g/dL → ${(val * 10).toFixed(1)} g/L`,
        };
      }
      return { valueSi: val, detectedUnit: 'g/L' };
    },
  },
  {
    key: 'creatinine',
    patterns: [/(?:血清)?肌酐|\bcreatinine\b|\bcrea\b|\bscr\b|\bcr\b(?![a-z%])/i],
    detectUnit: (val, u, pref) => {
      if (u.includes('mg/dl') || (!u && (pref === 'US' || val < 15))) {
        return {
          valueSi: usToSi('creatinine', val),
          detectedUnit: 'mg/dL',
          note: `${val} mg/dL → ${(val * 88.401).toFixed(1)} µmol/L`,
        };
      }
      return { valueSi: val, detectedUnit: 'µmol/L' };
    },
  },
  {
    key: 'glucose',
    patterns: [/空腹血糖|葡萄糖|\bfasting\s+glucose\b|\bglucose\b|\bfpg\b|\bglu\b/i],
    detectUnit: (val, u, pref) => {
      if (u.includes('mg/dl') || (!u && (pref === 'US' || val > 25))) {
        return {
          valueSi: usToSi('glucose', val),
          detectedUnit: 'mg/dL',
          note: `${val} mg/dL → ${(val * 0.0555).toFixed(2)} mmol/L`,
        };
      }
      return { valueSi: val, detectedUnit: 'mmol/L' };
    },
  },
  {
    key: 'crp',
    patterns: [/(?:超敏|高敏)?\s*c\s*反应蛋白|\bhs[\s-]*crp\b|\bc[\s-]*reactive\s*protein\b|\bcrp\b/i],
    detectUnit: (val, u) => {
      if (u.includes('mg/dl')) {
        return {
          valueSi: val * 10,
          detectedUnit: 'mg/dL',
          note: `${val} mg/dL → ${(val * 10).toFixed(2)} mg/L`,
        };
      }
      return { valueSi: val, detectedUnit: 'mg/L' };
    },
  },
  {
    key: 'lymphocytePct',
    patterns: [/淋巴细胞(?:百分比|百分率|比率|%)|\blymphocytes?\s*%|\blymph\s*%|\blym\s*%|\blymphocytes?\b(?!\s*(?:abs|#|count))/i],
    detectUnit: (val) => ({ valueSi: val, detectedUnit: '%' }),
  },
  {
    key: 'neutrophilPct',
    patterns: [/中性粒细胞(?:百分比|百分率|比率|%)|\bneutrophils?\s*%|\bneut\s*%|\bneu\s*%|\bneutrophils?\b(?!\s*(?:abs|#|count))/i],
    detectUnit: (val) => ({ valueSi: val, detectedUnit: '%' }),
  },
  {
    key: 'mcv',
    patterns: [/平均红细胞体积|\bmcv\b/i],
    detectUnit: (val) => ({ valueSi: val, detectedUnit: 'fL' }),
  },
  {
    key: 'rdw',
    patterns: [/红细胞分布宽度(?:\s*-\s*cv|变异系数)?|\brdw[\s-]*cv\b|\brdw\b/i],
    detectUnit: (val) => ({ valueSi: val, detectedUnit: '%' }),
  },
  {
    key: 'alp',
    patterns: [/碱性磷酸酶|\balkaline\s+phosphatase\b|\balp\b|\bakp\b/i],
    detectUnit: (val) => ({ valueSi: val, detectedUnit: 'U/L' }),
  },
  {
    key: 'wbc',
    patterns: [/白细胞(?:计数|总数)?|\bwhite\s+blood\s+cell|\bwbc\b/i],
    detectUnit: (val, u) => {
      if (val > 100 || (val > 50 && (u === '/ul' || u === '/µl'))) {
        const normalized = val / 1000;
        return {
          valueSi: normalized,
          detectedUnit: '10⁹/L',
          note: `${val.toLocaleString('en-US')} /µL → ${normalized.toFixed(2)} 10⁹/L`,
        };
      }
      return { valueSi: val, detectedUnit: '10⁹/L' };
    },
  },
  {
    key: 'hba1c',
    patterns: [/糖化血红蛋白|\bhba1c\b|\ba1c\b/i],
    detectUnit: (val) => ({ valueSi: val, detectedUnit: '%' }),
  },
  {
    key: 'fastingInsulin',
    patterns: [/空腹胰岛素|\binsulin\b|\bins\b/i],
    detectUnit: (val, u, pref) => {
      if (u.includes('pmol') || (!u && val > 35)) {
        return { valueSi: val, detectedUnit: 'pmol/L' };
      }
      if (
        u.includes('miu') ||
        u.includes('mu/l') ||
        u.includes('uiu') ||
        u.includes('µiu') ||
        u.includes('μiu') ||
        u.includes('uu') ||
        u.includes('µu') ||
        u.includes('μu') ||
        (!u && pref === 'US')
      ) {
        return {
          valueSi: usToSi('fastingInsulin', val),
          detectedUnit: u.includes('miu') ? 'mIU/L' : 'µIU/mL',
          note: `${val} ${u.includes('miu') ? 'mIU/L' : 'µIU/mL'} → ${(val * 6.945).toFixed(1)} pmol/L`,
        };
      }
      return { valueSi: usToSi('fastingInsulin', val), detectedUnit: 'µIU/mL' };
    },
  },
  {
    key: 'triglycerides',
    patterns: [/甘油三酯|\btriglycerides?\b|\btg\b/i],
    detectUnit: (val, u, pref) => {
      if (u.includes('mg/dl') || (!u && (pref === 'US' || val > 15))) {
        return {
          valueSi: usToSi('triglycerides', val),
          detectedUnit: 'mg/dL',
          note: `${val} mg/dL → ${usToSi('triglycerides', val).toFixed(2)} mmol/L`,
        };
      }
      return { valueSi: val, detectedUnit: 'mmol/L' };
    },
  },
  {
    key: 'hdl',
    patterns: [/高密度脂蛋白(?:胆固醇)?|\bhdl[\s-]*c\b|\bhdl\b/i],
    detectUnit: (val, u, pref) => {
      if (u.includes('mg/dl') || (!u && (pref === 'US' || val > 10))) {
        return {
          valueSi: usToSi('hdl', val),
          detectedUnit: 'mg/dL',
          note: `${val} mg/dL → ${usToSi('hdl', val).toFixed(2)} mmol/L`,
        };
      }
      return { valueSi: val, detectedUnit: 'mmol/L' };
    },
  },
  {
    key: 'ldl',
    patterns: [/低密度脂蛋白(?:胆固醇)?|\bldl[\s-]*c\b|\bldl\b/i],
    detectUnit: (val, u, pref) => {
      if (u.includes('mg/dl') || (!u && (pref === 'US' || val > 15))) {
        return {
          valueSi: usToSi('ldl', val),
          detectedUnit: 'mg/dL',
          note: `${val} mg/dL → ${usToSi('ldl', val).toFixed(2)} mmol/L`,
        };
      }
      return { valueSi: val, detectedUnit: 'mmol/L' };
    },
  },
  {
    key: 'totalCholesterol',
    patterns: [/总胆固醇|\btotal\s+cholesterol\b|\bchol\b|\btc\b/i],
    detectUnit: (val, u, pref) => {
      if (u.includes('mg/dl') || (!u && (pref === 'US' || val > 25))) {
        return {
          valueSi: usToSi('totalCholesterol', val),
          detectedUnit: 'mg/dL',
          note: `${val} mg/dL → ${usToSi('totalCholesterol', val).toFixed(2)} mmol/L`,
        };
      }
      return { valueSi: val, detectedUnit: 'mmol/L' };
    },
  },
  {
    key: 'apob',
    patterns: [/载脂蛋白\s*b|\bapolipoprotein\s*b\b|\bapo[\s-]*b\b/i],
    detectUnit: (val, u, pref) => {
      if (u.includes('mg/dl') || (!u && (pref === 'US' || val > 5))) {
        return {
          valueSi: usToSi('apob', val),
          detectedUnit: 'mg/dL',
          note: `${val} mg/dL → ${(val * 0.01).toFixed(2)} g/L`,
        };
      }
      return { valueSi: val, detectedUnit: 'g/L' };
    },
  },
  {
    key: 'ast',
    patterns: [/谷草转氨酶|天门冬氨酸氨基转移酶|\bast\b|\bsgot\b/i],
    detectUnit: (val) => ({ valueSi: val, detectedUnit: 'U/L' }),
  },
  {
    key: 'alt',
    patterns: [/谷丙转氨酶|丙氨酸氨基转移酶|\balt\b|\bsgpt\b/i],
    detectUnit: (val) => ({ valueSi: val, detectedUnit: 'U/L' }),
  },
  {
    key: 'platelets',
    patterns: [/血小板(?:计数)?|\bplatelets?\b|\bplt\b/i],
    detectUnit: (val) => {
      if (val > 5000) {
        const normalized = val / 1000;
        return {
          valueSi: normalized,
          detectedUnit: '10⁹/L',
          note: `${val.toLocaleString('en-US')} /µL → ${normalized.toFixed(0)} 10⁹/L`,
        };
      }
      return { valueSi: val, detectedUnit: '10⁹/L' };
    },
  },
];

export function parseLabReportText(rawText: string, preferredUnitSystem: UnitSystem = 'SI'): ParseLabResult {
  if (!rawText || typeof rawText !== 'string') {
    return { fields: [], unmatchedCount: 0 };
  }

  const rawLines = rawText.split(LINE_SPLIT_REGEX);
  const seen = new Set<BiomarkerKey>();
  const fields: ParsedLabField[] = [];
  let unmatchedCount = 0;

  for (let li = 0; li < rawLines.length; li += 1) {
    const line = cleanLine(rawLines[li]);
    if (line.length <= 1 || !HAS_DIGIT_REGEX.test(line)) continue;

    let matched = false;
    for (let ri = 0; ri < ALIAS_RULES.length; ri += 1) {
      const rule = ALIAS_RULES[ri];
      if (seen.has(rule.key)) continue;

      const patterns = rule.patterns;
      for (let pi = 0; pi < patterns.length; pi += 1) {
        const hit = patterns[pi].exec(line);
        if (!hit) continue;

        // Avoid confusing non-HDL / HDL / LDL with Total Cholesterol or RDW-SD with RDW-CV
        if (rule.key === 'totalCholesterol' && NON_TC_LIPID_REGEX.test(line)) continue;
        if (rule.key === 'rdw' && RDW_SD_REGEX.test(line)) continue;

        const after = line.slice(hit.index + hit[0].length);
        const vm = VALUE_REGEX.exec(after);
        if (!vm) continue;

        const belowLimit = Boolean(vm[1]);
        const rawValue = Number.parseFloat(vm[2].includes(',') ? vm[2].replace(/,/g, '') : vm[2]);
        if (!Number.isFinite(rawValue) || rawValue <= 0) continue;

        const unitText = vm[3] ? vm[3].toLowerCase().replace(WHITESPACE_REGEX, '') : '';
        const converted = rule.detectUnit(rawValue, unitText, preferredUnitSystem);

        let finalSi = converted.valueSi;
        let note = converted.note;
        if (belowLimit && rule.key === 'crp') {
          const est = Math.max(0.05, Number((converted.valueSi * 0.6).toFixed(2)));
          note = `< ${rawValue} ${converted.detectedUnit} → 低于检测下限，按 ${est.toFixed(2)} mg/L 估算`;
          finalSi = est;
        }

        fields.push({
          key: rule.key,
          rawValue,
          detectedUnit: converted.detectedUnit,
          valueSi: Number(finalSi.toFixed(4)),
          confidence: unitText && !belowLimit ? 'high' : 'medium',
          sourceLine: line.slice(0, 72),
          autoUnitNote: note,
          belowLimit,
        });
        seen.add(rule.key);
        matched = true;
        break;
      }
      if (matched) break;
    }

    if (!matched) {
      unmatchedCount += 1;
    }
  }

  return { fields, unmatchedCount };
}

export const SAMPLE_CN_REPORT = `体检报告摘要（示例虚构数据）
白蛋白 (ALB): 42.5 g/L
血清肌酐 (CREA): 86 umol/L
空腹血糖 (GLU): 5.65 mmol/L
超敏C反应蛋白 (hs-CRP): 2.15 mg/L
淋巴细胞百分比 (LYMPH%): 24.5 %
中性粒细胞百分比 (NEUT%): 65.2 %
平均红细胞体积 (MCV): 94.2 fL
红细胞分布宽度 (RDW-CV): 13.7 %
碱性磷酸酶 (ALP): 89 U/L
白细胞计数 (WBC): 7.1 10^9/L
甘油三酯 (TG): 1.62 mmol/L
高密度脂蛋白 (HDL-C): 1.15 mmol/L
低密度脂蛋白 (LDL-C): 2.52 mmol/L
总胆固醇 (TC): 4.45 mmol/L
载脂蛋白B (ApoB): 0.96 g/L
糖化血红蛋白 (HbA1c): 5.55 %
谷草转氨酶 (AST): 27 U/L
谷丙转氨酶 (ALT): 34 U/L
血小板 (PLT): 245 10^9/L`;

export const SAMPLE_US_REPORT = `Quest Diagnostics Longevity Panel (Synthetic Sample)
Albumin: 4.6 g/dL
Creatinine: 0.88 mg/dL
Fasting Glucose: 84 mg/dL
hs-CRP: 0.35 mg/L
Lymphocytes %: 33.5 %
Neutrophils %: 54.0 %
MCV: 88.0 fL
RDW: 12.2 %
Alkaline Phosphatase (ALP): 58 U/L
WBC: 4.9 10^3/uL
Triglycerides: 64 mg/dL
HDL-C: 66 mg/dL
LDL-C: 74 mg/dL
Total Cholesterol: 154 mg/dL
ApoB: 62 mg/dL
HbA1c: 5.0 %
Fasting Insulin: 4.1 uU/mL
AST: 19 U/L
ALT: 17 U/L
Platelets: 235 10^3/uL`;
