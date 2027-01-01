'use client';

import { ArrowRight, Award, FileUp, Info, PenLine, Share2, ShieldCheck, TrendingDown, TrendingUp, Zap } from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';
import { BIOMARKER_MAP } from '@/lib/clinical/biomarkers';
import { CLINICAL_PERSONAS } from '@/lib/clinical/presets';
import { getTierLabel } from '@/lib/clinical/share';
import type { ClinicalReport, Locale } from '@/lib/clinical/types';

interface HeroStageProps {
  report: ClinicalReport;
  locale: Locale;
  activePersonaId: string;
  onSelectPersona: (id: string) => void;
  onOpenPaste: () => void;
  onOpenGuided: () => void;
  onOpenScreener: () => void;
  onOpenShare: () => void;
  onJumpSimulator: () => void;
}

export function HeroStage({
  report,
  locale,
  activePersonaId,
  onSelectPersona,
  onOpenPaste,
  onOpenGuided,
  onOpenScreener,
  onOpenShare,
  onJumpSimulator,
}: HeroStageProps) {
  const isZh = locale === 'zh';
  const pa = report.phenoAge;
  const isYounger = pa.phenoAgeAccel <= -1.0;
  const isWarning = pa.phenoAgeAccel > 1.5;

  const auraColor = isYounger
    ? 'rgba(16, 185, 129, 0.24)'
    : isWarning
    ? 'rgba(217, 119, 6, 0.24)'
    : 'rgba(154, 123, 79, 0.22)';
  const dialStroke = isYounger ? '#34D399' : isWarning ? '#F59E0B' : '#D4AF37';
  const deltaBadgeClass = isYounger
    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35'
    : isWarning
    ? 'bg-amber-500/20 text-amber-200 border-amber-400/35'
    : 'bg-[#D4AF37]/20 text-[#F3D999] border-[#D4AF37]/35';

  // Radial gauge arc
  const r = 90;
  const circumference = 2 * Math.PI * r;
  const totalArc = circumference * 0.75;
  const youthNorm = Math.min(0.98, Math.max(0.14, (15 - pa.phenoAgeAccel) / 30));
  const activeArc = totalArc * youthNorm;

  const topCulprit = pa.contributions[0];
  const topDef = topCulprit ? BIOMARKER_MAP[topCulprit.key] : null;
  const deltaSign = pa.phenoAgeAccel > 0 ? '+' : '';

  return (
    <section
      id="bio-age-result"
      className="no-print relative overflow-hidden rounded-[28px] sm:rounded-[34px] bg-[#0E1211] text-[#F7F5F0] px-5 py-7 sm:px-9 sm:py-10 lg:px-11 lg:py-12 shadow-[0_24px_60px_rgba(14,18,17,0.28)] border border-white/10"
    >
      {/* Dynamic subtle ambient aura — changes with biological age */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-[460px] w-[460px] rounded-full blur-[95px] transition-colors duration-700"
        style={{ background: auraColor }}
      />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-[320px] w-[320px] rounded-full blur-[110px] bg-emerald-900/25" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: Magnetic Headline + 3-Path Onboarding */}
        <div className="lg:col-span-7 space-y-5 min-w-0">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/15 bg-white/6 px-3.5 py-1.5 text-[11.5px] font-medium text-[#D8D3C8]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#5CE1B8] shrink-0" />
            <span>
              {isZh
                ? '100% 浏览器本地零上传 · Levine 2018 顶刊公式 · 中美报告通用'
                : '100% On-Device Zero Upload • Levine 2018 • SI & US Labs'}
            </span>
          </div>

          <h1 className="font-serif text-[30px] sm:text-[40px] lg:text-[44px] leading-[1.15] font-medium tracking-[-0.02em] text-white">
            {isZh ? (
              <>
                体检报告全「正常」？
                <br />
                看看你的身体，<span className="text-[#5CE1B8] whitespace-nowrap">到底几岁了。</span>
              </>
            ) : (
              <>
                Your labs said “Normal.”
                <br />
                See how old your body <span className="text-[#5CE1B8] whitespace-nowrap">really is.</span>
              </>
            )}
          </h1>

          <p className="text-[14.5px] sm:text-[16px] leading-relaxed text-[#C4C9C5] max-w-xl">
            {isZh
              ? '无需注册、不存隐私。拖入体检 PDF、贴一段文字，或者手边没报告直接 30 秒初测，立刻揪出拖累寿命的头号指标。'
              : 'No signup, zero server uploads. Drop a lab PDF, paste report text, or take the 30-second habit screener to spot your top aging driver instantly.'}
          </p>

          {/* 3-Path Effortless Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenPaste}
              className="inline-flex items-center gap-2 rounded-full bg-[#10B981] hover:bg-[#0EA472] px-5 py-3 text-[13.5px] font-semibold text-[#061812] shadow-lg shadow-emerald-950/50 transition-all cursor-pointer"
            >
              <FileUp className="h-4 w-4" />
              {isZh ? '导入体检 PDF / 粘贴文字' : 'Import PDF / Paste Labs'}
            </button>

            <button
              type="button"
              onClick={onOpenScreener}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 hover:bg-white/16 px-4.5 py-3 text-[13.5px] font-medium text-white backdrop-blur-sm transition-all cursor-pointer"
            >
              <Zap className="h-4 w-4 text-[#F3D999]" />
              {isZh ? '没体检单？30秒极速初测' : 'No Labs? 30s Quick Check'}
            </button>

            <button
              type="button"
              onClick={onOpenGuided}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 hover:border-white/40 px-4 py-3 text-[13px] font-medium text-[#D8D3C8] hover:text-white transition-all cursor-pointer"
            >
              <PenLine className="h-3.5 w-3.5" />
              {isZh ? '对照化验单填空' : 'Guided Entry'}
            </button>
          </div>

          {/* 1-Click Demo Personas */}
          <div className="pt-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#8F9993] mb-2">
              {isZh ? '先点个真实模型体验一下效果：' : 'Preview instant sample profiles:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {CLINICAL_PERSONAS.map((p) => {
                const active = activePersonaId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`persona-${p.id}`}
                    onClick={() => onSelectPersona(p.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition-all cursor-pointer ${
                      active
                        ? 'border-[#5CE1B8] bg-[#5CE1B8]/18 text-white'
                        : 'border-white/14 bg-white/5 text-[#C4C9C5] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span>{isZh ? p.titleZh : p.titleEn}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono ${
                        active ? 'bg-[#5CE1B8]/25 text-[#A7F3D0]' : 'bg-white/10 text-[#A8B0AC]'
                      }`}
                    >
                      {isZh ? p.badgeZh : p.badgeEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Precision Dark-Glass Biological Age Reveal Card */}
        <div className="lg:col-span-5 min-w-0">
          <div className="rounded-[26px] border border-white/14 bg-white/[0.045] backdrop-blur-md p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#9A8B6B] block">
                  {isZh ? 'Levine PhenoAge 2018 实时评估' : 'Live PhenoAge Reveal'}
                </span>
                <span className="text-[13px] font-medium text-white/90 inline-flex items-center gap-1.5 mt-0.5">
                  <Award className="h-3.5 w-3.5 text-[#5CE1B8]" />
                  {getTierLabel(pa.tier, locale)}
                </span>
              </div>

              <button
                type="button"
                data-testid="open-share-btn"
                onClick={onOpenShare}
                className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#0E1211] hover:bg-[#F0EDE5] px-3.5 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer shrink-0"
              >
                <Share2 className="h-3.5 w-3.5" />
                {isZh ? '导出分享卡' : 'Share Card'}
              </button>
            </div>

            {/* Radial Dial */}
            <div className="flex flex-col items-center">
              <div className="relative w-[224px] h-[224px]">
                <svg viewBox="0 0 220 220" className="w-full h-full -rotate-[225deg]">
                  <circle
                    cx="110"
                    cy="110"
                    r={r}
                    fill="none"
                    stroke="rgba(255,255,255,0.10)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${totalArc} ${circumference}`}
                  />
                  <circle
                    cx="110"
                    cy="110"
                    r={r}
                    fill="none"
                    stroke={dialStroke}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${activeArc} ${circumference}`}
                    className="transition-all duration-700 ease-out"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                  <span className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-[#A4AEA8]">
                    {isZh ? (pa.isEstimated ? '生物年龄 (估算)' : '真实生物年龄') : (pa.isEstimated ? 'PhenoAge (est.)' : 'Biological Age')}
                  </span>
                  <AnimatedNumber
                    value={pa.phenoAge}
                    decimals={1}
                    data-testid="phenoage-value"
                    className="font-serif text-[58px] leading-none font-medium tracking-tight text-white tabular-nums mt-1"
                  />
                  <span className="text-[12px] text-[#9EA7A2] mt-1.5 tabular-nums">
                    {isZh ? `日历年龄 ${pa.chronologicalAge} 岁` : `vs Age ${pa.chronologicalAge}`}
                  </span>
                  <span
                    data-testid="phenoage-delta"
                    className={`mt-2.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[12px] font-mono font-semibold tabular-nums ${deltaBadgeClass}`}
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
            </div>

            {pa.isEstimated && (
              <div
                data-testid="estimated-warning"
                className="flex items-start gap-2 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-2 text-[11.5px] text-amber-100"
              >
                <Info className="h-3.5 w-3.5 text-amber-300 shrink-0 mt-0.5" />
                <span>
                  {isZh
                    ? `估算模式：缺 ${pa.missingCoreKeys.map((k) => BIOMARKER_MAP[k].nameZh).join('、')}（暂按人群中位数代入）`
                    : `Estimated: missing ${pa.missingCoreKeys.map((k) => BIOMARKER_MAP[k].abbr).join(', ')}`}
                </span>
              </div>
            )}

            {/* 3 Telemetry Tiles */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-2.5">
                <span className="text-[10.5px] text-[#9EA7A2] block">{isZh ? '衰老速率' : 'Pace'}</span>
                <span className="font-mono text-[17px] font-semibold text-white tabular-nums">
                  {pa.paceRatio.toFixed(2)}×
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-2.5">
                <span className="text-[10.5px] text-[#9EA7A2] block">{isZh ? '同龄分位' : 'Percentile'}</span>
                <span className="font-mono text-[17px] font-semibold text-[#5CE1B8] tabular-nums">
                  {pa.cohortPercentile}%
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-2.5">
                <span className="text-[10.5px] text-[#9EA7A2] block">{isZh ? '医院判定正常' : 'Lab Normal'}</span>
                <span className="font-mono text-[17px] font-semibold text-[#F3D999] tabular-nums">
                  {pa.hospitalNormalCount}/{pa.totalCoreEvaluated}
                </span>
              </div>
            </div>

            {/* #1 Culprit Spotlight */}
            {topDef && (
              <div className="rounded-2xl border border-white/12 bg-black/30 px-3.5 py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[10.5px] font-mono text-[#9EA7A2] block">
                    {topCulprit.yearsImpact > 0
                      ? isZh
                        ? '头号催老元凶'
                        : '#1 AGING DRIVER'
                      : isZh
                      ? '头号抗衰王牌'
                      : '#1 YOUTH ASSET'}
                  </span>
                  <p className="text-[13px] font-semibold text-white truncate">
                    {isZh ? topDef.nameZh : topDef.nameEn}{' '}
                    <span
                      className={`font-mono ${
                        topCulprit.yearsImpact > 0 ? 'text-amber-300' : 'text-[#5CE1B8]'
                      }`}
                    >
                      {topCulprit.yearsImpact > 0 ? '+' : ''}
                      {topCulprit.yearsImpact.toFixed(1)}y
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onJumpSimulator}
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[11.5px] font-medium text-[#5CE1B8] shrink-0 cursor-pointer transition-colors"
                >
                  {isZh ? '试试逆转' : 'Simulate'}
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
