'use client';

import { memo, useMemo, useState } from 'react';
import { ArrowRight, FlaskConical, Zap } from 'lucide-react';
import { BIOMARKER_MAP } from '@/lib/clinical/biomarkers';
import {
  BIOMARKER_SHEET_HINTS,
  evaluateQuickScreener,
  type DietHabit,
  type ExerciseHabit,
  type SleepHabit,
  type StressHabit,
} from '@/lib/clinical/screener';
import type { Locale, Sex } from '@/lib/clinical/types';

interface QuickHabitScreenerProps {
  locale: Locale;
  initialAge: number;
  initialSex: Sex;
  onGoToLabImport: () => void;
}

export const QuickHabitScreener = memo(function QuickHabitScreener({
  locale,
  initialAge,
  initialSex,
  onGoToLabImport,
}: QuickHabitScreenerProps) {
  const isZh = locale === 'zh';
  const [age, setAge] = useState(initialAge);
  const [sleep, setSleep] = useState<SleepHabit>('occasional_late');
  const [exercise, setExercise] = useState<ExerciseHabit>('light');
  const [diet, setDiet] = useState<DietHabit>('takeout');
  const [stress, setStress] = useState<StressHabit>('afternoon_slump');

  const result = useMemo(
    () => evaluateQuickScreener({ age, sex: initialSex, sleep, exercise, diet, stress }),
    [age, initialSex, sleep, exercise, diet, stress]
  );

  const ringR = 52;
  const ringC = 2 * Math.PI * ringR;
  const ringDash = (result.vitalityScore / 100) * ringC;
  const scoreColor =
    result.vitalityScore >= 75 ? '#0E7A5F' : result.vitalityScore >= 50 ? '#B45309' : '#B91C1C';

  const gapText =
    result.estimatedGapMax <= 0
      ? `${result.estimatedGapMin.toFixed(1)} ~ ${result.estimatedGapMax.toFixed(1)}`
      : `${result.estimatedGapMin > 0 ? '+' : ''}${result.estimatedGapMin.toFixed(1)} ~ +${Math.max(0.2, result.estimatedGapMax).toFixed(1)}`;

  const renderGroup = <T extends string>(
    titleZh: string,
    titleEn: string,
    value: T,
    onChange: (v: T) => void,
    options: Array<{ id: T; emoji: string; zh: string; en: string }>
  ) => (
    <div className="space-y-1.5">
      <p className="text-[12px] font-semibold text-ink">{isZh ? titleZh : titleEn}</p>
      <div className="grid grid-cols-3 gap-2">
        {options.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              data-testid={`screener-${opt.id}`}
              onClick={() => onChange(opt.id)}
              className={`rounded-2xl border px-2.5 py-2.5 text-center transition-all cursor-pointer ${
                active
                  ? 'border-ink bg-ink text-alabaster shadow-sm'
                  : 'border-line bg-alabaster/60 text-ink hover:border-ink/40'
              }`}
            >
              <span className="text-lg block leading-none mb-1">{opt.emoji}</span>
              <span className="text-[11.5px] font-medium block leading-tight">
                {isZh ? opt.zh : opt.en}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      id="quick-screener"
      className="no-print scroll-mt-24 rounded-3xl border border-line bg-surface p-5 sm:p-7 shadow-[0_2px_20px_rgba(20,22,21,0.04)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/80 pb-4 mb-5">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-bronze inline-flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-amber-clin" />
            {isZh ? '手边没体检单？30 秒点选初测' : 'No Lab Sheet Handy? 30-Second Habit Screener'}
          </p>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-ink mt-0.5">
            {isZh ? '不用打字，先测你的生活方式衰老风险' : 'Estimate Your Lifestyle Aging Pressure'}
          </h2>
        </div>
        <span className="rounded-full bg-surface-muted px-3 py-1 text-[11px] font-mono text-ink-muted">
          AHA Life&apos;s Essential 8 · SLEEP 2024
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: 4 visual tap questions */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-line bg-alabaster/60 px-4 py-2.5">
            <span className="text-[12.5px] font-semibold text-ink">
              {isZh ? '你的年龄' : 'Your Age'}
            </span>
            <div className="flex items-center gap-3 flex-1 max-w-[260px] ml-4">
              <input
                type="range"
                min={18}
                max={85}
                value={age}
                onChange={(e) => setAge(Number.parseInt(e.target.value, 10))}
                className="clin-slider"
              />
              <span className="font-mono text-[15px] font-semibold text-ink tabular-nums w-9 text-right">
                {age}
              </span>
            </div>
          </div>

          {renderGroup('作息规律', 'Sleep Rhythm', sleep, setSleep, [
            { id: 'regular', emoji: '🌙', zh: '规律早睡', en: 'Regular 7–8h' },
            { id: 'occasional_late', emoji: '📱', zh: '偶尔熬夜', en: 'Occasional Late' },
            { id: 'chronic_late', emoji: '🦉', zh: '经常熬夜', en: 'Frequent Debt' },
          ])}

          {renderGroup('每周运动', 'Weekly Movement', exercise, setExercise, [
            { id: 'active', emoji: '🏃', zh: '3次以上', en: '3+ Sessions' },
            { id: 'light', emoji: '🚶', zh: '偶尔散步', en: 'Light Walks' },
            { id: 'sedentary', emoji: '🪑', zh: '基本久坐', en: 'Sedentary' },
          ])}

          {renderGroup('日常饮食', 'Daily Diet', diet, setDiet, [
            { id: 'clean', emoji: '🥗', zh: '清淡均衡', en: 'Whole Foods' },
            { id: 'takeout', emoji: '🍱', zh: '外卖偏多', en: 'Takeout Heavy' },
            { id: 'high_sugar_late', emoji: '🧋', zh: '甜饮夜宵', en: 'Sugar & Late' },
          ])}

          {renderGroup('精力状态', 'Daytime Energy', stress, setStress, [
            { id: 'energetic', emoji: '✨', zh: '精力充沛', en: 'Steady High' },
            { id: 'afternoon_slump', emoji: '😴', zh: '下午易困', en: 'PM Slump' },
            { id: 'chronic_fatigue', emoji: '😮‍💨', zh: '持续疲惫', en: 'Drained' },
          ])}
        </div>

        {/* Right: Instant Vitality Score + Top 3 Priority Labs */}
        <div className="lg:col-span-5 rounded-3xl border border-line bg-alabaster/70 p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative w-[124px] h-[124px] shrink-0">
              <svg viewBox="0 0 124 124" className="w-full h-full -rotate-90">
                <circle cx="62" cy="62" r={ringR} fill="none" stroke="#E4DFD5" strokeWidth="10" />
                <circle
                  cx="62"
                  cy="62"
                  r={ringR}
                  fill="none"
                  stroke={scoreColor}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${ringDash} ${ringC}`}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] font-mono text-ink-muted">{isZh ? '活力分' : 'SCORE'}</span>
                <span
                  data-testid="screener-score"
                  className="font-serif text-[34px] font-medium leading-none text-ink tabular-nums"
                >
                  {result.vitalityScore}
                </span>
              </div>
            </div>

            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-ink">
                {isZh ? result.tierLabelZh : result.tierLabelEn}
              </p>
              <p className="font-mono text-[13px] font-semibold mt-1" style={{ color: scoreColor }}>
                {isZh ? `估算风险区间：${gapText} 岁` : `Risk range: ${gapText} yrs`}
              </p>
              <p className="text-[11.5px] text-ink-muted mt-1 leading-snug">
                {isZh
                  ? '仅供无血检初筛参考，导入真实体检单可获精准 PhenoAge。'
                  : 'Habit risk range only. Import real labs for exact Levine PhenoAge.'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-bronze inline-flex items-center gap-1.5">
              <FlaskConical className="h-3.5 w-3.5" />
              {isZh ? '根据你的习惯，下次体检最该盯紧这 3 项：' : 'Top 3 Blood Markers to Check First:'}
            </p>
            {result.priorityLabs.map((item) => {
              const def = BIOMARKER_MAP[item.key];
              const hint = BIOMARKER_SHEET_HINTS[item.key];
              return (
                <div key={item.key} className="rounded-xl border border-line bg-surface px-3 py-2">
                  <div className="flex items-center justify-between gap-2 text-[12.5px]">
                    <span className="font-semibold text-ink">
                      {isZh ? def.nameZh : def.nameEn}
                    </span>
                    <span className="font-mono text-[10.5px] text-emerald-clin shrink-0">
                      {isZh ? hint.zh : hint.en}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-ink-muted mt-0.5">
                    {isZh ? item.reasonZh : item.reasonEn}
                  </p>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onGoToLabImport}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-ink hover:opacity-90 py-3 px-4 text-[13px] font-semibold text-alabaster transition-opacity cursor-pointer"
          >
            {isZh ? '去导入真实体检单，算精准生物年龄' : 'Import Real Labs for Exact PhenoAge'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
});
