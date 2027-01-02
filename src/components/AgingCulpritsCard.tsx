'use client';

import { memo } from 'react';

import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { BIOMARKER_MAP } from '@/lib/clinical/biomarkers';
import { BIOMARKER_SHEET_HINTS } from '@/lib/clinical/screener';
import type { ClinicalReport, Locale, UnitSystem } from '@/lib/clinical/types';
import { convertForDisplay, formatNumber } from '@/lib/clinical/units';

interface AgingCulpritsCardProps {
  report: ClinicalReport;
  locale: Locale;
  unitSystem: UnitSystem;
}

function OrganRadarSvg({ scores, locale }: { scores: ClinicalReport['systemScores']; locale: Locale }) {
  const cx = 135;
  const cy = 122;
  const rMax = 80;
  const angles = scores.map((_, idx) => (-90 + idx * (360 / scores.length)) * (Math.PI / 180));

  const pt = (radius: number, angle: number) => ({
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  });

  const rings = [0.25, 0.5, 0.75, 1.0];
  const dataPath =
    scores
      .map((s, idx) => {
        const p = pt((Math.max(15, s.score) / 100) * rMax, angles[idx]);
        return `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      })
      .join(' ') + ' Z';

  return (
    <svg viewBox="0 0 270 245" className="w-full max-w-[270px] mx-auto" role="img" aria-label="5-System Longevity Radar">
      {rings.map((ring) => {
        const ringPath =
          angles
            .map((a, idx) => {
              const p = pt(rMax * ring, a);
              return `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
            })
            .join(' ') + ' Z';
        return (
          <path key={ring} d={ringPath} fill="none" stroke="#E4DFD5" strokeWidth={ring === 1 ? 1.2 : 0.8} />
        );
      })}
      {angles.map((a, idx) => {
        const end = pt(rMax, a);
        const labelPt = pt(rMax + 25, a);
        const sys = scores[idx];
        return (
          <g key={sys.system}>
            <line x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="#E4DFD5" strokeWidth="0.9" />
            <text x={labelPt.x} y={labelPt.y - 3} textAnchor="middle" className="fill-ink text-[10.5px] font-medium">
              {locale === 'zh' ? sys.labelZh : sys.labelEn}
            </text>
            <text x={labelPt.x} y={labelPt.y + 10} textAnchor="middle" className="fill-emerald-clin font-mono text-[10px] font-semibold">
              {sys.score}
            </text>
          </g>
        );
      })}
      <path d={dataPath} fill="#0E7A5F" fillOpacity="0.18" stroke="#0E7A5F" strokeWidth="2.2" />
      {scores.map((s, idx) => {
        const p = pt((Math.max(15, s.score) / 100) * rMax, angles[idx]);
        return <circle key={s.system} cx={p.x} cy={p.y} r="3.8" fill="#141615" stroke="#FFFFFF" strokeWidth="1.5" />;
      })}
    </svg>
  );
}

export const AgingCulpritsCard = memo(function AgingCulpritsCard({ report, locale, unitSystem }: AgingCulpritsCardProps) {
  const isZh = locale === 'zh';
  const pa = report.phenoAge;
  const top3 = pa.contributions.slice(0, 3);
  const medals = ['01', '02', '03'];

  return (
    <section
      id="culprits"
      className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
    >
      {/* Left: Top 3 Plain-Language Culprits / Assets */}
      <div className="lg:col-span-7 rounded-3xl border border-line bg-surface p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-bronze">
            {isZh ? '一眼看懂 · 化验单关键拆解' : 'Plain-Language Breakdown'}
          </p>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-ink mt-0.5 mb-4">
            {isZh ? '最影响你生理年龄的 3 项指标' : 'Top 3 Drivers of Your Biological Age'}
          </h2>

          <div className="space-y-3">
            {top3.map((item, idx) => {
              const def = BIOMARKER_MAP[item.key];
              const hint = BIOMARKER_SHEET_HINTS[item.key];
              const isAging = item.yearsImpact > 0.15;
              const unit = unitSystem === 'SI' ? def.siUnit : def.usUnit;
              const dec = unitSystem === 'SI' ? def.decimalsSi : def.decimalsUs;
              const valStr = formatNumber(convertForDisplay(item.key, item.currentSi, unitSystem), dec);

              return (
                <div
                  key={item.key}
                  className={`rounded-2xl border p-4 flex items-start justify-between gap-3 ${
                    isAging
                      ? 'border-amber-clin/30 bg-amber-clin/6'
                      : 'border-emerald-clin/30 bg-emerald-clin/6'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`font-mono text-[12px] font-bold h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isAging ? 'bg-amber-clin text-white' : 'bg-emerald-clin text-white'
                      }`}
                    >
                      {medals[idx]}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-semibold text-ink">
                          {isZh ? def.nameZh : def.nameEn}
                        </span>
                        <span className="font-mono text-[12px] text-ink-muted">
                          {valStr} {unit}
                        </span>
                        <span className="rounded-md bg-surface border border-line px-1.5 py-0.5 text-[10px] font-mono text-ink-muted">
                          {isZh ? hint.zh : hint.en}
                        </span>
                      </div>
                      <p className="text-[12.5px] leading-relaxed text-ink-muted mt-1">
                        {isZh ? def.summaryZh : def.summaryEn}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-[14px] font-bold tabular-nums shrink-0 ${
                      isAging ? 'text-amber-clin' : 'text-emerald-clin'
                    }`}
                  >
                    {item.yearsImpact >= 0 ? '+' : ''}
                    {item.yearsImpact.toFixed(1)}y
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {pa.outOfRangeWarning && (
          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-vermilion-clin/30 bg-vermilion-clin/8 p-3 text-[12px] text-vermilion-clin">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              {isZh
                ? '检测到极端值：如近期感冒、发热或剧烈运动，建议康复 10–14 天后复测。'
                : 'Extreme outlier detected: recent illness or intense exercise can spike CRP/WBC temporarily. Re-test 10–14 days after recovery.'}
            </span>
          </div>
        )}
      </div>

      {/* Right: 5-System Organ Radar + Hidden Gap Callout */}
      <div className="lg:col-span-5 rounded-3xl border border-line bg-surface p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-bronze text-center">
            {isZh ? '五大器官系统健康画像' : '5-System Longevity Radar'}
          </p>
          <div className="mt-2">
            <OrganRadarSvg scores={report.systemScores} locale={locale} />
          </div>
        </div>

        {pa.suboptimalDespiteNormalCount > 0 ? (
          <div className="mt-2 rounded-2xl border border-amber-clin/30 bg-amber-clin/8 p-3.5 text-[12.5px] leading-relaxed text-ink">
            <span className="font-semibold text-amber-clin block mb-0.5">
              {isZh ? '⚠️ 为什么体检写「正常」却老得快？' : '⚠️ The Hidden Longevity Gap'}
            </span>
            {isZh
              ? `您有 ${pa.hospitalNormalCount}/${pa.totalCoreEvaluated} 项核心指标都在医院「没生病」参考值内，但其中 ${pa.suboptimalDespiteNormalCount} 项已经偏离长寿最优区间。`
              : `${pa.hospitalNormalCount}/${pa.totalCoreEvaluated} core labs pass hospital ranges, yet ${pa.suboptimalDespiteNormalCount} sit outside optimal longevity zones.`}
          </div>
        ) : (
          <div className="mt-2 rounded-2xl border border-emerald-clin/30 bg-emerald-clin/8 p-3.5 text-[12.5px] text-emerald-clin flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              {isZh
                ? '恭喜！当前核心指标整体稳居顶刊长寿最优区间。'
                : 'Strong profile: core markers sit squarely inside longevity optimal ranges.'}
            </span>
          </div>
        )}
      </div>
    </section>
  );
});
