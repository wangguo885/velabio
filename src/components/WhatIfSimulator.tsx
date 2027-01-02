'use client';

import { memo, useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';
import { BIOMARKER_MAP } from '@/lib/clinical/biomarkers';
import { calculatePhenoAge } from '@/lib/clinical/engine';
import type { BiomarkerKey, BiomarkerValuesSi, ClinicalReport, Locale, Sex, UnitSystem } from '@/lib/clinical/types';
import { convertForDisplay, formatNumber } from '@/lib/clinical/units';

interface WhatIfSimulatorProps {
  age: number;
  sex: Sex;
  baseValuesSi: BiomarkerValuesSi;
  baseReport: ClinicalReport;
  locale: Locale;
  unitSystem: UnitSystem;
}

const SLIDER_KEYS: BiomarkerKey[] = ['glucose', 'crp', 'rdw', 'albumin', 'wbc', 'alp'];

interface HabitPreset {
  id: string;
  zh: string;
  en: string;
  testId?: string;
  values: Partial<Record<BiomarkerKey, number>>;
}

const HABIT_PRESETS: HabitPreset[] = [
  {
    id: 'glucose',
    zh: '🥗 戒夜宵 + 餐后快走',
    en: '🥗 Post-meal walks',
    values: { glucose: 4.75 },
  },
  {
    id: 'sleep',
    zh: '😴 规律早睡 + 控炎',
    en: '😴 Sleep & lower CRP',
    values: { crp: 0.4, wbc: 5.0 },
  },
  {
    id: 'training',
    zh: '🏃 有氧 + 力量训练',
    en: '🏃 Zone 2 + Strength',
    values: { rdw: 12.3, albumin: 46.5, alp: 60 },
  },
  {
    id: 'optimal',
    zh: '✨ 90天全力逆龄',
    en: '✨ Snap to Optimal',
    testId: 'sim-optimal-btn',
    values: { glucose: 4.7, crp: 0.35, rdw: 12.2, albumin: 46.5, wbc: 4.9, alp: 58 },
  },
];

export const WhatIfSimulator = memo(function WhatIfSimulator({
  age,
  sex,
  baseValuesSi,
  baseReport,
  locale,
  unitSystem,
}: WhatIfSimulatorProps) {
  const isZh = locale === 'zh';
  const [overrides, setOverrides] = useState<Partial<Record<BiomarkerKey, number>>>({});
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const simValuesSi = useMemo(
    () => ({ ...baseValuesSi, ...overrides }),
    [baseValuesSi, overrides]
  );

  const simResult = useMemo(
    () => calculatePhenoAge({ age, sex, valuesSi: simValuesSi }),
    [age, sex, simValuesSi]
  );

  const baseAge = baseReport.phenoAge.phenoAge;
  const deltaSaved = simResult.phenoAge - baseAge;

  const applyPreset = (p: HabitPreset) => {
    setActivePreset(p.id);
    setOverrides(p.values);
  };

  const reset = () => {
    setActivePreset(null);
    setOverrides({});
  };

  const maxAbsImpact = Math.max(
    1.0,
    ...baseReport.phenoAge.contributions.map((c) => Math.abs(c.yearsImpact))
  );

  return (
    <section
      id="simulator"
      className="scroll-mt-24 rounded-3xl border border-line bg-surface p-5 sm:p-7 print-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line/80 pb-4 mb-5">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-bronze">
            {isZh ? '90 天逆龄时光机' : 'What-If Time Machine'}
          </p>
          <h3 className="font-serif text-xl sm:text-2xl font-medium text-ink mt-0.5 flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-emerald-clin" />
            {isZh ? '点一个好习惯，看你最多能年轻几岁' : 'Simulate Reversing Your Biological Age'}
          </h3>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-full border border-line bg-alabaster px-3.5 py-1.5 text-[12px] font-medium text-ink-muted hover:text-ink cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {isZh ? '重置' : 'Reset'}
        </button>
      </div>

      {/* 1-Click Habit Presets */}
      <div className="flex flex-wrap gap-2 mb-6">
        {HABIT_PRESETS.map((p) => {
          const isOpt = p.id === 'optimal';
          const active = activePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              data-testid={p.testId}
              onClick={() => applyPreset(p)}
              className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-all cursor-pointer ${
                isOpt
                  ? active
                    ? 'border-emerald-clin bg-emerald-clin text-white shadow-sm'
                    : 'border-emerald-clin/50 bg-emerald-clin/10 text-emerald-clin hover:bg-emerald-clin hover:text-white'
                  : active
                  ? 'border-ink bg-ink text-alabaster'
                  : 'border-line bg-alabaster text-ink hover:border-ink/40'
              }`}
            >
              {isZh ? p.zh : p.en}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sliders */}
        <div className="lg:col-span-7 space-y-3.5">
          {SLIDER_KEYS.map((key) => {
            const def = BIOMARKER_MAP[key];
            const currentSi = simValuesSi[key] ?? (def.optimalRangeSi.min + def.optimalRangeSi.max) / 2;
            const unit = unitSystem === 'SI' ? def.siUnit : def.usUnit;
            const decimals = unitSystem === 'SI' ? def.decimalsSi : def.decimalsUs;
            const dispVal = formatNumber(convertForDisplay(key, currentSi, unitSystem), decimals);
            const dispOpt = `${formatNumber(convertForDisplay(key, def.optimalRangeSi.min, unitSystem), decimals)}–${formatNumber(convertForDisplay(key, def.optimalRangeSi.max, unitSystem), decimals)}`;

            return (
              <div key={key} className="rounded-2xl border border-line bg-alabaster/45 p-3.5">
                <div className="flex items-center justify-between text-[13px] mb-2">
                  <div>
                    <span className="font-semibold text-ink">
                      {isZh ? def.nameZh : def.nameEn}
                    </span>
                    <span className="ml-2 text-[11px] font-mono text-emerald-clin">
                      OPT {dispOpt}
                    </span>
                  </div>
                  <span className="font-mono font-semibold text-ink tabular-nums">
                    {dispVal} <span className="text-[11px] font-normal text-ink-muted">{unit}</span>
                  </span>
                </div>
                <input
                  type="range"
                  data-testid={`slider-${key}`}
                  className="clin-slider"
                  min={def.sliderMinSi}
                  max={def.sliderMaxSi}
                  step={def.sliderStepSi}
                  value={Math.min(def.sliderMaxSi, Math.max(def.sliderMinSi, currentSi))}
                  onChange={(e) => {
                    setActivePreset(null);
                    setOverrides((prev) => ({
                      ...prev,
                      [key]: Number.parseFloat(e.target.value),
                    }));
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Before -> After Dark Stage + Waterfall */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative overflow-hidden rounded-3xl bg-[#0E1211] text-alabaster p-5 border border-white/10">
            {deltaSaved <= -0.5 && (
              <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-emerald-500/25 blur-3xl" />
            )}
            <div className="relative z-10">
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#9EA7A2] inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#5CE1B8]" />
                {isZh ? '推演前后对比' : 'Before → After Simulation'}
              </span>

              <div className="mt-3 flex items-center gap-3">
                <div>
                  <span className="text-[11px] text-[#9EA7A2] block">{isZh ? '当前' : 'Now'}</span>
                  <span className="font-serif text-3xl text-white/65 tabular-nums line-through decoration-white/25">
                    {baseAge.toFixed(1)}
                  </span>
                </div>
                <ArrowRight className="h-5 w-5 text-[#5CE1B8] shrink-0" />
                <div>
                  <span className="text-[11px] text-[#5CE1B8] block">{isZh ? '推演后' : 'Projected'}</span>
                  <AnimatedNumber
                    value={simResult.phenoAge}
                    decimals={1}
                    data-testid="sim-phenoage"
                    className="font-serif text-5xl font-medium tracking-tight text-white tabular-nums leading-none"
                  />
                </div>
              </div>

              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 font-mono text-[13px] font-semibold tabular-nums">
                <span
                  data-testid="sim-delta"
                  className={deltaSaved <= -0.05 ? 'text-[#5CE1B8]' : deltaSaved >= 0.05 ? 'text-[#FCA5A5]' : 'text-alabaster'}
                >
                  {deltaSaved > 0 ? '+' : ''}
                  {deltaSaved.toFixed(1)} {isZh ? '岁变化' : 'yrs delta'}
                </span>
              </div>

              <p className="mt-3 text-[12px] leading-relaxed text-[#A4AEA8]">
                {isZh
                  ? '基于 Levine 2018 真实偏导方程实时计算，帮你一眼找到最省力、收益最大的抗衰抓手。'
                  : 'Computed directly with exact Levine 2018 coefficients to rank your highest-leverage habits.'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-alabaster/45 p-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-ink-muted mb-3">
              {isZh ? '各指标对当前衰老差值的贡献排行' : 'Biomarker Leverage Waterfall'}
            </p>
            <div className="space-y-2.5">
              {baseReport.phenoAge.contributions.map((c) => {
                const def = BIOMARKER_MAP[c.key];
                const barWidth = Math.min(100, (Math.abs(c.yearsImpact) / maxAbsImpact) * 100);
                const worse = c.yearsImpact > 0;
                return (
                  <div key={c.key} className="grid grid-cols-12 items-center gap-2 text-[11.5px]">
                    <span className="col-span-3 font-mono font-medium text-ink truncate">
                      {def.abbr}
                    </span>
                    <div className="col-span-6 h-2 rounded-full bg-line/70 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${worse ? 'bg-amber-clin' : 'bg-emerald-clin'}`}
                        style={{ width: `${Math.max(4, barWidth)}%` }}
                      />
                    </div>
                    <span
                      className={`col-span-3 text-right font-mono font-semibold tabular-nums ${
                        worse ? 'text-amber-clin' : 'text-emerald-clin'
                      }`}
                    >
                      {worse ? '+' : ''}
                      {c.yearsImpact.toFixed(1)}y
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
