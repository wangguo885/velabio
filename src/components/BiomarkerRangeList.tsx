'use client';

import { memo, useState } from 'react';
import { AlertCircle, BookOpen, CheckCircle2, Info } from 'lucide-react';
import Link from 'next/link';
import { BIOMARKER_MAP, getBiomarkerRanges } from '@/lib/clinical/biomarkers';
import type { BiomarkerEvaluation, BiomarkerStatus, BiomarkerSystem, ClinicalReport, Locale, Sex, UnitSystem } from '@/lib/clinical/types';
import { convertForDisplay, formatNumber } from '@/lib/clinical/units';

interface BiomarkerRangeListProps {
  report: ClinicalReport;
  locale: Locale;
  unitSystem: UnitSystem;
  sex: Sex;
}

const GUIDE_SLUGS: Record<string, string> = {
  crp: 'hs-crp',
  rdw: 'rdw',
  glucose: 'fasting-glucose-hba1c',
  hba1c: 'fasting-glucose-hba1c',
  apob: 'apob',
  egfr: 'egfr-ckd-epi-2021',
  tyg: 'tyg-index',
  remnant_c: 'remnant-cholesterol',
  fib4: 'fib-4',
  nlr: 'nlr-ratio',
};

function statusBadge(status: BiomarkerStatus, isZh: boolean) {
  if (status === 'optimal') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-clin/10 px-2 py-0.5 text-[11px] font-medium text-emerald-clin">
        <CheckCircle2 className="h-3 w-3" />
        {isZh ? '长寿最优' : 'Optimal'}
      </span>
    );
  }
  if (status === 'normal_suboptimal') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-clin/10 px-2 py-0.5 text-[11px] font-medium text-amber-clin">
        <Info className="h-3 w-3" />
        {isZh ? '正常但偏离' : 'Suboptimal'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-vermilion-clin/10 px-2 py-0.5 text-[11px] font-medium text-vermilion-clin">
      <AlertCircle className="h-3 w-3" />
      {isZh ? '建议关注' : 'Elevated Risk'}
    </span>
  );
}

function DualZoneBar({ ev, unitSystem, sex }: { ev: BiomarkerEvaluation; unitSystem: UnitSystem; sex: Sex }) {
  const def = BIOMARKER_MAP[ev.key];
  const { hospitalRangeSi, optimalRangeSi } = getBiomarkerRanges(ev.key, sex);
  const span = Math.max(def.sliderMaxSi - def.sliderMinSi, 1e-6);
  const pct = (v: number) => Math.min(100, Math.max(0, ((v - def.sliderMinSi) / span) * 100));

  const hospLeft = pct(hospitalRangeSi.min);
  const hospWidth = Math.max(4, pct(hospitalRangeSi.max) - hospLeft);

  const optLeft = pct(optimalRangeSi.min);
  const optWidth = Math.max(4, pct(optimalRangeSi.max) - optLeft);

  const dotColor =
    ev.status === 'optimal'
      ? 'bg-emerald-clin ring-emerald-clin/25'
      : ev.status === 'normal_suboptimal'
      ? 'bg-amber-clin ring-amber-clin/25'
      : 'bg-vermilion-clin ring-vermilion-clin/25';

  const unit = unitSystem === 'SI' ? def.siUnit : def.usUnit;
  const decimals = unitSystem === 'SI' ? def.decimalsSi : def.decimalsUs;
  const dispOptMin = formatNumber(convertForDisplay(ev.key, optimalRangeSi.min, unitSystem), decimals);
  const dispOptMax = formatNumber(convertForDisplay(ev.key, optimalRangeSi.max, unitSystem), decimals);
  const dispHospMin = formatNumber(convertForDisplay(ev.key, hospitalRangeSi.min, unitSystem), decimals);
  const dispHospMax = formatNumber(convertForDisplay(ev.key, hospitalRangeSi.max, unitSystem), decimals);

  return (
    <div className="mt-2.5">
      <div className="relative h-2.5 rounded-full bg-surface-muted overflow-visible">
        {/* Hospital standard reference zone */}
        <div
          className="absolute top-0 h-2.5 rounded-full bg-[#CFCAC0]"
          style={{ left: `${hospLeft}%`, width: `${hospWidth}%` }}
          title={`Hospital: ${dispHospMin}–${dispHospMax} ${unit}`}
        />
        {/* Longevity optimal zone */}
        <div
          className="absolute top-0 h-2.5 rounded-full bg-emerald-clin/45 border border-emerald-clin/70"
          style={{ left: `${optLeft}%`, width: `${optWidth}%` }}
          title={`Optimal: ${dispOptMin}–${dispOptMax} ${unit}`}
        />
        {/* User marker dot */}
        <div
          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full border-2 border-surface ring-4 transition-all duration-300 ${dotColor}`}
          style={{ left: `${ev.positionPct}%` }}
        />
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[10.5px] font-mono text-ink-muted">
        <span>
          H: {dispHospMin}–{dispHospMax}
        </span>
        <span className="text-emerald-clin font-medium">
          OPT: {dispOptMin}–{dispOptMax} {unit}
        </span>
      </div>
    </div>
  );
}

export const BiomarkerRangeList = memo(function BiomarkerRangeList({ report, locale, unitSystem, sex }: BiomarkerRangeListProps) {
  const isZh = locale === 'zh';
  const [filter, setFilter] = useState<'all' | 'attention' | BiomarkerSystem>('all');
  const contribMap = new Map(report.phenoAge.contributions.map((c) => [c.key, c.yearsImpact]));
  const attentionCount = report.evaluations.filter((e) => e.status !== 'optimal').length;

  const matchesFilter = (ev: BiomarkerEvaluation) => {
    if (filter === 'all') return true;
    if (filter === 'attention') return ev.status !== 'optimal';
    return BIOMARKER_MAP[ev.key].system === filter;
  };

  const coreEvals = report.evaluations.filter((e) => BIOMARKER_MAP[e.key].core && matchesFilter(e));
  const extEvals = report.evaluations.filter((e) => !BIOMARKER_MAP[e.key].core && matchesFilter(e));

  const filterChips: Array<{ id: typeof filter; zh: string; en: string }> = [
    { id: 'all', zh: '全部指标', en: 'All' },
    { id: 'attention', zh: `需优先关注 (${attentionCount})`, en: `Needs Focus (${attentionCount})` },
    { id: 'metabolic', zh: '代谢', en: 'Metabolic' },
    { id: 'inflammatory', zh: '炎症', en: 'Inflam' },
    { id: 'cardiovascular', zh: '心血管', en: 'Cardio' },
    { id: 'hematologic', zh: '血液', en: 'Blood' },
    { id: 'hepatorenal', zh: '肝肾', en: 'Organs' },
  ];

  return (
    <div className="space-y-6">
      {/* Derived Clinical Indices Grid */}
      <section className="rounded-3xl border border-line bg-surface p-5 sm:p-7 print-card">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-bronze">
              {isZh ? '临床衍生复合指数' : 'Derived Clinical Indices'}
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-medium text-ink mt-0.5">
              {isZh ? '医院化验单不会替你算的 9 个隐藏指标' : 'Indices Standard Lab Sheets Never Print'}
            </h3>
          </div>
          <Link
            href="/biomarkers"
            className="no-print inline-flex items-center gap-1.5 text-[12.5px] font-medium text-emerald-clin hover:underline"
          >
            <BookOpen className="h-3.5 w-3.5" />
            {isZh ? '查看公式文献库' : 'Formula Library'}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {report.derivedIndices.map((idx) => {
            const slug = GUIDE_SLUGS[idx.id];
            return (
              <div
                key={idx.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  idx.discordanceFlag
                    ? 'border-vermilion-clin/40 bg-vermilion-clin/5'
                    : 'border-line bg-alabaster/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] font-semibold text-ink">
                      {isZh ? idx.nameZh : idx.nameEn}
                    </p>
                    <p className="text-[11px] text-ink-muted mt-0.5">{idx.citation}</p>
                  </div>
                  {statusBadge(idx.status, isZh)}
                </div>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-semibold text-ink tabular-nums">
                    {idx.id === 'egfr' || idx.id === 'remnant_c' || idx.id === 'non_hdl'
                      ? idx.value.toFixed(0)
                      : idx.value.toFixed(2)}
                  </span>
                  <span className="text-[11px] font-mono text-ink-muted">{idx.unit}</span>
                </div>

                <p className="mt-1 text-[11px] font-mono text-emerald-clin">
                  {isZh ? '最优目标：' : 'Optimal: '}
                  {isZh ? idx.optimalLabelZh : idx.optimalLabelEn}
                </p>

                <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">
                  {isZh ? idx.interpretationZh : idx.interpretationEn}
                </p>

                {idx.discordanceFlag && (
                  <p className="mt-2 rounded-xl bg-vermilion-clin/10 px-2.5 py-1.5 text-[11.5px] font-medium text-vermilion-clin">
                    {isZh ? idx.discordanceNoteZh : idx.discordanceNoteEn}
                  </p>
                )}

                {slug && (
                  <Link
                    href={`/biomarkers/${slug}`}
                    className="no-print mt-2.5 inline-block text-[11.5px] font-medium text-ink hover:text-emerald-clin underline underline-offset-4"
                  >
                    {isZh ? '查看公式与改善方案 →' : 'Formula & protocol →'}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Dual-Zone Biomarker Comparison */}
      <section className="rounded-3xl border border-line bg-surface p-5 sm:p-7 print-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-bronze">
              {isZh ? '双区间对比' : 'Dual-Zone Comparison'}
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-medium text-ink mt-0.5">
              {isZh ? '医院「不生病」范围 vs 顶刊「长寿最优」区间' : 'Hospital Reference vs Longevity Optimal'}
            </h3>
          </div>
          <div className="flex items-center gap-4 text-[11.5px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-4 rounded-full bg-[#CFCAC0] inline-block" />
              {isZh ? '医院常规' : 'Hospital'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-4 rounded-full bg-emerald-clin/55 border border-emerald-clin inline-block" />
              {isZh ? '长寿最优' : 'Optimal'}
            </span>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="no-print flex flex-wrap gap-2 mb-5">
          {filterChips.map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-ink bg-ink text-alabaster'
                    : 'border-line bg-alabaster text-ink-muted hover:text-ink'
                }`}
              >
                {isZh ? chip.zh : chip.en}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {coreEvals.map((ev) => {
            const def = BIOMARKER_MAP[ev.key];
            const impact = contribMap.get(ev.key) ?? 0;
            const unit = unitSystem === 'SI' ? def.siUnit : def.usUnit;
            const decimals = unitSystem === 'SI' ? def.decimalsSi : def.decimalsUs;
            const valDisp = formatNumber(convertForDisplay(ev.key, ev.valueSi, unitSystem), decimals);
            const slug = GUIDE_SLUGS[ev.key];

            return (
              <div key={ev.key} className="rounded-2xl border border-line bg-alabaster/40 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold rounded-md bg-ink/8 px-1.5 py-0.5 text-ink">
                        {def.abbr}
                      </span>
                      <span className="text-[14px] font-semibold text-ink">
                        {isZh ? def.nameZh : def.nameEn}
                      </span>
                    </div>
                    <p className="text-[11px] text-ink-muted mt-1 line-clamp-1">
                      {isZh ? def.summaryZh : def.summaryEn}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-lg font-semibold text-ink tabular-nums">
                      {valDisp}
                    </span>
                    <span className="ml-1 text-[11px] font-mono text-ink-muted">{unit}</span>
                    <div className="mt-0.5">{statusBadge(ev.status, isZh)}</div>
                  </div>
                </div>

                <DualZoneBar ev={ev} unitSystem={unitSystem} sex={sex} />

                <div className="mt-2.5 flex items-center justify-between text-[11px]">
                  <span
                    className={`font-mono font-medium tabular-nums ${
                      impact > 0.25 ? 'text-vermilion-clin' : impact < -0.25 ? 'text-emerald-clin' : 'text-ink-muted'
                    }`}
                  >
                    {impact >= 0 ? `+${impact.toFixed(2)}` : impact.toFixed(2)} {isZh ? '岁影响' : 'yrs impact'}
                  </span>
                  {slug ? (
                    <Link href={`/biomarkers/${slug}`} className="no-print text-ink-muted hover:text-ink underline underline-offset-2">
                      {def.citation}
                    </Link>
                  ) : (
                    <span className="text-ink-muted">{def.citation}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {extEvals.length > 0 && (
          <div className="mt-6 pt-5 border-t border-line/80">
            <h4 className="text-[12px] font-mono uppercase tracking-[0.14em] text-ink-muted mb-3">
              {isZh ? '扩展代谢、脂质与肝肾指标' : 'Extended Metabolic, Lipid & Hepatorenal Panel'}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {extEvals.map((ev) => {
                const def = BIOMARKER_MAP[ev.key];
                const unit = unitSystem === 'SI' ? def.siUnit : def.usUnit;
                const decimals = unitSystem === 'SI' ? def.decimalsSi : def.decimalsUs;
                const valDisp = formatNumber(convertForDisplay(ev.key, ev.valueSi, unitSystem), decimals);
                return (
                  <div key={ev.key} className="rounded-xl border border-line bg-surface p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-medium text-ink">
                        {isZh ? def.nameZh : def.nameEn}
                      </span>
                      <span className="font-mono text-[14px] font-semibold text-ink tabular-nums">
                        {valDisp} <span className="text-[10.5px] font-normal text-ink-muted">{unit}</span>
                      </span>
                    </div>
                    <DualZoneBar ev={ev} unitSystem={unitSystem} sex={sex} />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
});
