'use client';

import { memo } from 'react';

import Link from 'next/link';
import { FileDown, FlaskConical, Lock, Sparkles, Stethoscope } from 'lucide-react';
import { useAppContext } from './LocaleProvider';
import type { ClinicalReport, Locale } from '@/lib/clinical/types';

interface ProtocolAndBriefProps {
  report: ClinicalReport;
  locale: Locale;
  isDemoPersona?: boolean;
}

export const ProtocolAndBrief = memo(function ProtocolAndBrief({ report, locale, isDemoPersona = false }: ProtocolAndBriefProps) {
  const isZh = locale === 'zh';
  const { license } = useAppContext();
  const unlocked = license.active || isDemoPersona;
  const questions = isZh ? report.doctorQuestionsZh : report.doctorQuestionsEn;
  const visibleRecs = unlocked ? report.protocol : report.protocol.slice(0, 1);
  const hiddenCount = Math.max(0, report.protocol.length - visibleRecs.length);

  return (
    <div className="space-y-6">
      {/* 90-Day Evidence Protocol */}
      <section className="rounded-3xl border border-line bg-surface p-5 sm:p-7 print-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/80 pb-4 mb-5">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-bronze">
              {license.active && license.brand
                ? `${license.brand} · ${isZh ? '专属循证方案' : 'Branded Evidence Protocol'}`
                : isZh
                ? '循证 90 天干预方案'
                : 'Evidence-Graded 90-Day Protocol'}
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-medium text-ink mt-0.5">
              {isZh ? '按生物年龄收益排序的优先行动' : 'Prioritized Longevity Levers'}
            </h3>
          </div>
          {unlocked ? (
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1.5 rounded-full border border-ink bg-alabaster px-4 py-2 text-[12.5px] font-medium text-ink hover:bg-ink hover:text-alabaster transition-colors cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              {isZh ? '打印 / 导出医生简报 PDF' : 'Print Clinician Brief'}
            </button>
          ) : (
            <Link
              href="/pricing"
              className="no-print inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[12.5px] font-medium text-alabaster hover:opacity-90"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#7BE2C1]" />
              {isZh ? '升级 Pro 导出 PDF 医生简报' : 'Unlock PDF Brief (Pro)'}
            </Link>
          )}
        </div>

        <div className="space-y-3.5">
          {visibleRecs.map((rec, idx) => (
            <div key={rec.id} className="rounded-2xl border border-line bg-alabaster/45 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-alabaster font-mono text-[12px] font-semibold">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="text-[15px] font-semibold text-ink">
                      {isZh ? rec.titleZh : rec.titleEn}
                    </h4>
                    <p className="text-[12px] text-amber-clin mt-0.5">
                      {isZh ? rec.triggerZh : rec.triggerEn}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono font-semibold ${
                      rec.grade === 'A'
                        ? 'bg-emerald-clin/12 text-emerald-clin'
                        : 'bg-bronze/15 text-bronze'
                    }`}
                  >
                    {rec.grade === 'A'
                      ? isZh
                        ? 'Grade A · RCT/荟萃'
                        : 'Grade A · RCT/Meta'
                      : isZh
                      ? 'Grade B · 指南/队列'
                      : 'Grade B · Guideline'}
                  </span>
                  <span className="rounded-full bg-ink/8 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-ink">
                    ~−{rec.estimatedYearsGain.toFixed(1)}y
                  </span>
                </div>
              </div>

              <p className="mt-3 text-[13px] leading-relaxed text-ink">
                {isZh ? rec.actionZh : rec.actionEn}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-ink-muted">
                <span className="inline-flex items-center gap-1.5 text-emerald-clin font-medium">
                  <FlaskConical className="h-3.5 w-3.5" />
                  {isZh ? rec.retestZh : rec.retestEn}
                </span>
                <span className="font-mono">{rec.citation}</span>
              </div>
            </div>
          ))}

          {!unlocked && hiddenCount > 0 && (
            <div className="no-print rounded-2xl border border-bronze/35 bg-bronze/8 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Lock className="h-5 w-5 text-bronze shrink-0 mt-0.5" />
                <div>
                  <p className="text-[14px] font-semibold text-ink">
                    {isZh
                      ? `还有 ${hiddenCount} 条专属 90 天干预建议 & 可打印 PDF 医生简报`
                      : `${hiddenCount} more personalized levers & printable Clinician PDF`}
                  </p>
                  <p className="text-[12.5px] text-ink-muted mt-0.5">
                    {isZh
                      ? '基础生物年龄计算永久免费；升级 Pro（创始价 ¥128/年 或 $79/年）解锁完整行动方案、无限年度存档与 PDF 导出。'
                      : 'Core PhenoAge stays free forever. Upgrade to Pro ($79/yr) for your complete 90-day plan, unlimited vault & PDF briefs.'}
                  </p>
                </div>
              </div>
              <Link
                href="/pricing"
                className="rounded-full bg-ink px-5 py-2.5 text-[13px] font-semibold text-alabaster hover:opacity-90 shrink-0"
              >
                {isZh ? '查看 Pro 权益 / 输入激活码' : 'Upgrade / Activate Key'}
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Clinician Brief / Questions for Doctor */}
      <section className="rounded-3xl border border-line bg-surface p-5 sm:p-7 print-card">
        <div className="flex items-center gap-2.5 mb-3">
          <Stethoscope className="h-5 w-5 text-emerald-clin" />
          <h3 className="font-serif text-xl font-medium text-ink">
            {isZh ? '下次复诊带给医生的 3 个精准问题' : 'Top 3 Questions for Your Physician'}
          </h3>
        </div>
        <ol className="space-y-2.5 text-[13.5px] leading-relaxed text-ink list-decimal pl-5">
          {questions.map((q, i) => (
            <li key={i}>{q}</li>
          ))}
        </ol>
        <p className="mt-4 pt-3 border-t border-line/70 text-[11.5px] leading-relaxed text-ink-muted">
          {isZh
            ? '医学免责声明：岁衡（VelaBio）提供的 PhenoAge 及全部衍生指数仅用于健康趋势科普与生活方式管理，不构成临床诊断、处方或医疗建议。任何异常结果或用药决策请务必咨询执业医师。'
            : 'Medical disclaimer: VelaBio provides peer-reviewed biomarker calculations for educational and preventive wellness tracking only. It does not diagnose, treat, or replace licensed medical advice.'}
        </p>
      </section>
    </div>
  );
});
