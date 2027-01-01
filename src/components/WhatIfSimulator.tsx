'use client';

import { useMemo, useState } from 'react';
import { RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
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

export function WhatIfSimulator({
  age,
  sex,
  baseValuesSi,
  baseReport,
  locale,
  unitSystem,
}: WhatIfSimulatorProps) {
  const isZh = locale === 'zh';
  const [overrides, setOverrides] = useState<Partial<Record<BiomarkerKey, number>>>({});

  const simValuesSi = useMemo(
    () => ({ ...baseValuesSi, ...overrides }),
    [baseValuesSi, overrides]
  );

  const simResult = useMemo(
    () => calculatePhenoAge({ age, sex, valuesSi: simValuesSi }),
    [age, sex, simValuesSi]
  );

  const baseAge = baseReport.phenoAge.phenoAge;
  const deltaSaved = simResult.phenoAge - baseAge; // negative = years reversed!

  const applyOptimalTarget = () => {
    setOverrides({
      glucose: 4.7,
      crp: 0.35,
      rdw: 12.2,
      albumin: 46.5,
      wbc: 4.9,
      alp: 58,
    });
  };

  const reset = () => setOverrides({});

  const maxAbsImpact = Math.max(
    1.0,
    ...baseReport.phenoAge.contributions.map((c) => Math.abs(c.yearsImpact))
  );

  return (
    <section className="rounded-3xl border border-line bg-surface p-5 sm:p-7 print-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/80 pb-4 mb-6">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-bronze">
            {isZh ? '交互式逆龄推演' : 'What-If Intervention Simulator'}
          </p>
          <h3 className="font-serif text-xl sm:text-2xl font-medium text-ink mt-0.5 flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-emerald-clin" />
            {isZh ? '拖动滑块，实时计算最多可逆转几岁' : 'Simulate Reversing Your Biological Age'}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="sim-optimal-btn"
            onClick={applyOptimalTarget}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-clin px-3.5 py-1.5 text-[12px] font-medium text-white transition-opacity hover:opacity-90 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isZh ? '一键拉到最优' : 'Snap to Optimal'}
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-alabaster px-3 py-1.5 text-[12px] font-medium text-ink-muted hover:text-ink cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isZh ? '重置' : 'Reset'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sliders */}
        <div className="lg:col-span-7 space-y-4">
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
                  onChange={(e) =>
                    setOverrides((prev) => ({
                      ...prev,
                      [key]: Number.parseFloat(e.target.value),
                    }))
                  }
                />
              </div>
            );
          })}
        </div>

        {/* Simulated Output + Waterfall Leverage Chart */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-ink text-alabaster p-5">
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-alabaster/65">
              {isZh ? '推演生物年龄' : 'Simulated PhenoAge'}
            </span>
            <div className="mt-2 flex items-baseline gap-3">
              <span
                data-testid="sim-phenoage"
                className="font-serif text-5xl font-medium tracking-tight tabular-nums"
              >
                {simResult.phenoAge.toFixed(1)}
              </span>
              <span className="text-sm text-alabaster/65">
                {isZh ? `（当前 ${baseAge.toFixed(1)}）` : `(from ${baseAge.toFixed(1)})`}
              </span>
            </div>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-alabaster/12 px-3 py-1 font-mono text-[13px] font-semibold tabular-nums">
              <span
                data-testid="sim-delta"
                className={deltaSaved <= -0.05 ? 'text-[#5CE1B8]' : deltaSaved >= 0.05 ? 'text-[#FCA5A5]' : 'text-alabaster'}
              >
                {deltaSaved > 0 ? '+' : ''}
                {deltaSaved.toFixed(1)} {isZh ? '岁变化' : 'yrs delta'}
              </span>
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-alabaster/75">
              {isZh
                ? '本推演使用 Levine 2018 真实偏导方程即时计算，用于识别最具投入产出比的改善杠杆，不构成医疗承诺。'
                : 'Calculated directly with exact Levine 2018 coefficients to rank your highest-leverage biomarkers. Informational only.'}
            </p>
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
}
