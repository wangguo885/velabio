'use client';

import { memo } from 'react';

import { TrendingDown } from 'lucide-react';
import { calculatePhenoAge } from '@/lib/clinical/engine';
import type { Locale, SavedLabEntry } from '@/lib/clinical/types';

interface LongitudinalChartProps {
  history: SavedLabEntry[];
  locale: Locale;
  isDemo?: boolean;
  onSeedDemoHistory?: () => void;
}

export const LongitudinalChart = memo(function LongitudinalChart({ history, locale, isDemo = false, onSeedDemoHistory }: LongitudinalChartProps) {
  const isZh = locale === 'zh';

  const points = [...history]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => {
      const calc = calculatePhenoAge({ age: entry.age, sex: entry.sex, valuesSi: entry.valuesSi });
      return {
        date: entry.date,
        label: entry.label,
        age: entry.age,
        bio: entry.phenoAge ?? calc.phenoAge,
      };
    });

  if (points.length < 2) {
    return (
      <section className="no-print rounded-3xl border border-line bg-surface p-5 sm:p-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-bronze">
            {isZh
              ? isDemo
                ? '示例病例趋势（不影响您的个人档案）'
                : '多期纵向追踪'
              : isDemo
              ? 'Sample Trend (Your Personal Vault Is Untouched)'
              : 'Longitudinal Lab Trend'}
          </p>
          <h3 className="font-serif text-xl font-medium text-ink mt-0.5">
            {isZh ? '记录两次以上血检，自动绘制逆龄轨迹曲线' : 'Track Your Biological Age Trajectory Over Time'}
          </h3>
        </div>
        {onSeedDemoHistory && (
          <button
            type="button"
            onClick={onSeedDemoHistory}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-alabaster px-4 py-2 text-[12.5px] font-medium text-ink hover:border-ink cursor-pointer"
          >
            <TrendingDown className="h-4 w-4 text-emerald-clin" />
            {isZh ? '预览 12 个月趋势示例' : 'Preview 12-Month Sample Trend'}
          </button>
        )}
      </section>
    );
  }

  const w = 680;
  const h = 210;
  const padL = 44;
  const padR = 26;
  const padT = 22;
  const padB = 34;

  const allVals = points.flatMap((p) => [p.age, p.bio]);
  const minY = Math.floor(Math.min(...allVals) - 2);
  const maxY = Math.ceil(Math.max(...allVals) + 2);
  const spanY = Math.max(4, maxY - minY);

  const xOf = (idx: number) =>
    padL + (idx / Math.max(1, points.length - 1)) * (w - padL - padR);
  const yOf = (val: number) =>
    padT + ((maxY - val) / spanY) * (h - padT - padB);

  const bioPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(p.bio).toFixed(1)}`)
    .join(' ');
  const agePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(p.age).toFixed(1)}`)
    .join(' ');

  const deltaFirstLast = points[points.length - 1].bio - points[0].bio;

  return (
    <section className="rounded-3xl border border-line bg-surface p-5 sm:p-7 print-card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-bronze">
            {isZh
              ? isDemo
                ? '示例病例趋势（不影响您的个人档案）'
                : '多期纵向追踪'
              : isDemo
              ? 'Sample Trend (Your Personal Vault Is Untouched)'
              : 'Longitudinal Lab Trend'}
          </p>
          <h3 className="font-serif text-xl font-medium text-ink mt-0.5">
            {isZh ? '生物年龄 vs 日历年龄演进曲线' : 'PhenoAge vs Chronological Age'}
          </h3>
        </div>
        <span
          className={`rounded-full px-3 py-1 font-mono text-[12px] font-semibold ${
            deltaFirstLast <= 0 ? 'bg-emerald-clin/10 text-emerald-clin' : 'bg-amber-clin/10 text-amber-clin'
          }`}
        >
          {deltaFirstLast > 0 ? '+' : ''}
          {deltaFirstLast.toFixed(1)} {isZh ? '岁净变化' : 'yrs net shift'}
        </span>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" role="img" aria-label="Longitudinal biological age trend">
        {[0, 0.5, 1].map((t) => {
          const val = maxY - spanY * t;
          const y = yOf(val);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#ECE8DF" strokeDasharray="4 4" />
              <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-ink-muted font-mono text-[10px]">
                {val.toFixed(0)}
              </text>
            </g>
          );
        })}

        <path d={agePath} fill="none" stroke="#9E988D" strokeWidth="1.8" strokeDasharray="5 5" />
        <path d={bioPath} fill="none" stroke="#0E7A5F" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

        {points.map((p, i) => (
          <g key={p.date + i}>
            <circle cx={xOf(i)} cy={yOf(p.bio)} r="5" fill="#141615" stroke="#FFFFFF" strokeWidth="2" />
            <text x={xOf(i)} y={yOf(p.bio) - 10} textAnchor="middle" className="fill-ink font-mono text-[11px] font-semibold">
              {p.bio.toFixed(1)}
            </text>
            <text x={xOf(i)} y={h - 10} textAnchor="middle" className="fill-ink-muted font-mono text-[10px]">
              {p.date.slice(0, 7)}
            </text>
          </g>
        ))}
      </svg>

      <div className="mt-2 flex items-center gap-5 text-[11.5px] text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 bg-emerald-clin inline-block" />
          {isZh ? '生物年龄 (PhenoAge)' : 'PhenoAge'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 border-t border-dashed border-[#9E988D] inline-block" />
          {isZh ? '日历年龄' : 'Chronological Age'}
        </span>
      </div>
    </section>
  );
});
