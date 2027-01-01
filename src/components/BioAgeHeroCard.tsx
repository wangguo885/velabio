'use client';

import { AlertTriangle, Award, Info, Share2, TrendingDown, TrendingUp } from 'lucide-react';
import { BIOMARKER_MAP } from '@/lib/clinical/biomarkers';
import type { ClinicalReport, Locale } from '@/lib/clinical/types';
import { getTierLabel } from '@/lib/clinical/share';

interface BioAgeHeroCardProps {
  report: ClinicalReport;
  locale: Locale;
  onOpenShare: () => void;
}

function getStatusAccent(accel: number) {
  if (accel <= -1.5) return { stroke: '#0E7A5F', text: 'text-emerald-clin', bg: 'bg-emerald-clin/10', border: 'border-emerald-clin/25' };
  if (accel <= 1.2) return { stroke: '#9A7B4F', text: 'text-bronze', bg: 'bg-bronze/10', border: 'border-bronze/25' };
  if (accel <= 4.0) return { stroke: '#B45309', text: 'text-amber-clin', bg: 'bg-amber-clin/10', border: 'border-amber-clin/25' };
  return { stroke: '#B91C1C', text: 'text-vermilion-clin', bg: 'bg-vermilion-clin/10', border: 'border-vermilion-clin/25' };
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
  const dataPath = scores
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
          <path
            key={ring}
            d={ringPath}
            fill="none"
            stroke="#E4DFD5"
            strokeWidth={ring === 1 ? 1.2 : 0.8}
          />
        );
      })}

      {angles.map((a, idx) => {
        const end = pt(rMax, a);
        const labelPt = pt(rMax + 25, a);
        const sys = scores[idx];
        return (
          <g key={sys.system}>
            <line x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="#E4DFD5" strokeWidth="0.9" />
            <text
              x={labelPt.x}
              y={labelPt.y - 3}
              textAnchor="middle"
              className="fill-ink text-[10.5px] font-medium"
            >
              {locale === 'zh' ? sys.labelZh : sys.labelEn}
            </text>
            <text
              x={labelPt.x}
              y={labelPt.y + 10}
              textAnchor="middle"
              className="fill-emerald-clin font-mono text-[10px] font-semibold"
            >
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

export function BioAgeHeroCard({ report, locale, onOpenShare }: BioAgeHeroCardProps) {
  const isZh = locale === 'zh';
  const pa = report.phenoAge;
  const accent = getStatusAccent(pa.phenoAgeAccel);
  const deltaSign = pa.phenoAgeAccel > 0 ? '+' : '';
  const tierLabel = getTierLabel(pa.tier, locale);

  // Radial gauge arc math
  const r = 92;
  const circumference = 2 * Math.PI * r;
  const arcFraction = 0.75; // 270 deg sweep
  const totalArc = circumference * arcFraction;
  // Map accel from [-15, +15] to [0.95, 0.12] youthfulness arc
  const youthNorm = Math.min(0.98, Math.max(0.1, (15 - pa.phenoAgeAccel) / 30));
  const activeArc = totalArc * youthNorm;

  return (
    <section className="rounded-3xl border border-line bg-surface p-5 sm:p-7 shadow-[0_2px_20px_rgba(20,22,21,0.04)] print-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/80 pb-4 mb-6">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-bronze">
            {isZh ? 'Levine PhenoAge 2018 临床评估' : 'Levine PhenoAge 2018 Evaluation'}
          </p>
          <h2 className="font-serif text-xl sm:text-2xl font-medium tracking-tight text-ink mt-0.5">
            {isZh ? '您的真实生理生物年龄' : 'Your Biological Age Profile'}
          </h2>
        </div>

        <button
          type="button"
          data-testid="open-share-btn"
          onClick={onOpenShare}
          className="no-print inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-alabaster transition-opacity hover:opacity-90 cursor-pointer"
        >
          <Share2 className="h-3.5 w-3.5" />
          {isZh ? '生成隐私分享卡' : 'Share Scorecard'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Radial Biological Age Dial */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-[228px] h-[228px]">
            <svg viewBox="0 0 220 220" className="w-full h-full -rotate-[225deg]">
              <circle
                cx="110"
                cy="110"
                r={r}
                fill="none"
                stroke="#ECE8DF"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${totalArc} ${circumference}`}
              />
              <circle
                cx="110"
                cy="110"
                r={r}
                fill="none"
                stroke={accent.stroke}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${activeArc} ${circumference}`}
                className="transition-all duration-500 ease-out"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-ink-muted">
                {isZh ? (pa.isEstimated ? '生物年龄 (估算)' : '生物年龄') : (pa.isEstimated ? 'PhenoAge (est.)' : 'PhenoAge')}
              </span>
              <span
                data-testid="phenoage-value"
                className="font-serif text-[58px] leading-none font-medium tracking-tight text-ink tabular-nums mt-1"
              >
                {pa.phenoAge.toFixed(1)}
              </span>
              <span className="text-[12px] text-ink-muted mt-1.5 tabular-nums">
                {isZh ? `日历年龄 ${pa.chronologicalAge} 岁` : `vs Chronological ${pa.chronologicalAge}`}
              </span>
              <span
                data-testid="phenoage-delta"
                className={`mt-2.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[12px] font-mono font-semibold tabular-nums ${accent.bg} ${accent.text} ${accent.border}`}
              >
                {pa.phenoAgeAccel <= 0 ? (
                  <TrendingDown className="h-3.5 w-3.5" />
                ) : (
                  <TrendingUp className="h-3.5 w-3.5" />
                )}
                {deltaSign}
                {pa.phenoAgeAccel.toFixed(1)} {isZh ? '岁' : 'yrs'}
              </span>
            </div>
          </div>
          <div className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink">
            <Award className={`h-4 w-4 ${accent.text}`} />
            {tierLabel}
          </div>
        </div>

        {/* Key Clinical Telemetry + Hidden Gap Callout */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-line bg-alabaster/70 p-3.5">
              <span className="text-[11px] text-ink-muted block">
                {isZh ? '衰老速率' : 'Aging Pace'}
              </span>
              <span className="font-mono text-2xl font-semibold text-ink tabular-nums mt-0.5 block">
                {pa.paceRatio.toFixed(2)}×
              </span>
              <span className="text-[10.5px] text-ink-muted">
                {isZh ? '1.00× 为同龄均值' : '1.00× cohort avg'}
              </span>
            </div>

            <div className="rounded-2xl border border-line bg-alabaster/70 p-3.5">
              <span className="text-[11px] text-ink-muted block">
                {isZh ? '同龄抗衰分位' : 'Youth Percentile'}
              </span>
              <span className="font-mono text-2xl font-semibold text-emerald-clin tabular-nums mt-0.5 block">
                {pa.cohortPercentile}%
              </span>
              <span className="text-[10.5px] text-ink-muted">
                {isZh ? 'NHANES 估算' : 'NHANES calibrated'}
              </span>
            </div>

            <div className="rounded-2xl border border-line bg-alabaster/70 p-3.5">
              <span className="text-[11px] text-ink-muted block">
                {isZh ? '10年死亡风险' : '10-Yr Risk (M)'}
              </span>
              <span className="font-mono text-2xl font-semibold text-ink tabular-nums mt-0.5 block">
                {(pa.mortality10Yr * 100).toFixed(2)}%
              </span>
              <span className="text-[10.5px] text-ink-muted">Gompertz model</span>
            </div>

            <div className="rounded-2xl border border-line bg-alabaster/70 p-3.5">
              <span className="text-[11px] text-ink-muted block">
                {isZh ? '医院判定正常' : 'Hospital Normal'}
              </span>
              <span className="font-mono text-2xl font-semibold text-ink tabular-nums mt-0.5 block">
                {pa.hospitalNormalCount}/{pa.totalCoreEvaluated}
              </span>
              <span className="text-[10.5px] text-amber-clin font-medium">
                {pa.suboptimalDespiteNormalCount > 0
                  ? isZh
                    ? `${pa.suboptimalDespiteNormalCount} 项有长寿缺口`
                    : `${pa.suboptimalDespiteNormalCount} suboptimal`
                  : isZh
                  ? '状态理想'
                  : 'Aligned'}
              </span>
            </div>
          </div>

          {pa.suboptimalDespiteNormalCount > 0 && (
            <div className="rounded-2xl border border-amber-clin/30 bg-amber-clin/8 p-3.5 text-[12.5px] leading-relaxed text-ink">
              <span className="font-semibold text-amber-clin block mb-0.5">
                {isZh ? '隐性长寿缺口提示' : 'The Hidden Longevity Gap'}
              </span>
              {isZh
                ? `您有 ${pa.hospitalNormalCount}/${pa.totalCoreEvaluated} 项核心指标落在医院「防病参考值」内，但其中 ${pa.suboptimalDespiteNormalCount} 项偏离长寿最优区间。`
                : `${pa.hospitalNormalCount} of ${pa.totalCoreEvaluated} core labs look "normal" on standard hospital printouts, yet ${pa.suboptimalDespiteNormalCount} sit outside peer-reviewed longevity optimal zones.`}
            </div>
          )}

          {pa.isEstimated && (
            <div
              data-testid="estimated-warning"
              className="flex items-start gap-2 rounded-2xl border border-amber-clin/40 bg-amber-clin/10 p-3 text-[12px] text-ink"
            >
              <Info className="h-4 w-4 text-amber-clin shrink-0 mt-0.5" />
              <span>
                <strong className="text-amber-clin">
                  {isZh
                    ? `估算模式（缺 ${pa.missingCoreKeys.length} 项核心指标）：`
                    : `Estimated (${pa.missingCoreKeys.length} core marker${pa.missingCoreKeys.length > 1 ? 's' : ''} missing): `}
                </strong>
                {pa.missingCoreKeys.map((k) => (isZh ? BIOMARKER_MAP[k].nameZh : BIOMARKER_MAP[k].abbr)).join('、')}
                {isZh
                  ? '。暂以人群中位数代入，补全后结果更精准。'
                  : '. Population medians are substituted until entered.'}
              </span>
            </div>
          )}

          {pa.outOfRangeWarning && (
            <div className="flex items-start gap-2 rounded-2xl border border-vermilion-clin/30 bg-vermilion-clin/8 p-3 text-[12px] text-vermilion-clin">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                {isZh
                  ? '检测到极端值：如近期感冒、发热或剧烈运动，建议康复 10–14 天后复测。'
                  : 'Extreme outlier detected: recent illness or heavy exercise can transiently spike CRP/WBC. Re-test 10–14 days after recovery.'}
              </span>
            </div>
          )}
        </div>

        {/* 5-System Organ Radar */}
        <div className="lg:col-span-3 flex flex-col items-center">
          <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-ink-muted mb-1">
            {isZh ? '五大系统长寿雷达' : '5-System Profile'}
          </span>
          <OrganRadarSvg scores={report.systemScores} locale={locale} />
        </div>
      </div>
    </section>
  );
}
