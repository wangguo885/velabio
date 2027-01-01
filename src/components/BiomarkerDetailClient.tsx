'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, FileText } from 'lucide-react';
import { HeaderNav } from './HeaderNav';
import { SiteFooter } from './SiteFooter';
import { useAppContext } from './LocaleProvider';
import type { BiomarkerGuide } from '@/lib/clinical/types';

export function BiomarkerDetailClient({ guide }: { guide: BiomarkerGuide }) {
  const { locale } = useAppContext();
  const isZh = locale === 'zh';

  return (
    <div className="min-h-screen bg-alabaster text-ink">
      <HeaderNav activePath="/biomarkers" />

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8">
        <Link
          href="/biomarkers"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          {isZh ? '返回指标库' : 'All Biomarkers'}
        </Link>

        <header className="space-y-3">
          <span className="inline-block rounded-full bg-emerald-clin/10 px-3 py-1 font-mono text-[11.5px] font-semibold text-emerald-clin">
            {guide.shortLabel}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-ink leading-tight">
            {isZh ? guide.titleZh : guide.titleEn}
          </h1>
          <p className="text-[16px] text-ink-muted font-medium">{isZh ? guide.titleEn : guide.titleZh}</p>
        </header>

        <section className="rounded-3xl border border-line bg-surface p-6 space-y-4">
          <h2 className="font-serif text-xl font-medium text-ink">
            {isZh ? '医院常规参考 vs 顶刊长寿最优' : 'Hospital Reference vs Longevity Optimal'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-line bg-alabaster/60 p-4">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-ink-muted">
                {isZh ? '医院常规参考值' : 'Standard Hospital Reference'}
              </p>
              <p className="mt-1.5 text-[15px] font-semibold text-ink">
                {isZh ? guide.hospitalNormalZh : guide.hospitalNormalEn}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-clin/35 bg-emerald-clin/8 p-4">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-emerald-clin">
                {isZh ? '长寿最优目标区间' : 'Longevity Optimal Range'}
              </p>
              <p className="mt-1.5 text-[15px] font-semibold text-ink">
                {isZh ? guide.longevityOptimalZh : guide.longevityOptimalEn}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-ink text-alabaster p-4 font-mono text-[12.5px] overflow-x-auto">
            {guide.formulaDisplay}
          </div>
        </section>

        <section className="rounded-3xl border border-line bg-surface p-6 space-y-3">
          <h2 className="font-serif text-2xl font-medium text-ink">
            {isZh ? '为什么这个指标至关重要' : 'Why It Matters'}
          </h2>
          <p className="text-[15px] leading-relaxed text-ink">
            {isZh ? guide.whyItMattersZh : guide.whyItMattersEn}
          </p>
          <p className="text-[13.5px] leading-relaxed text-ink-muted">
            {isZh ? guide.whyItMattersEn : guide.whyItMattersZh}
          </p>
        </section>

        <section className="rounded-3xl border border-line bg-surface p-6 space-y-4">
          <h2 className="font-serif text-2xl font-medium text-ink">
            {isZh ? '循证改善路径' : 'Evidence-Based Interventions'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {guide.interventionsEn.map((item, i) => (
              <div key={i} className="rounded-2xl border border-line bg-alabaster/50 p-4 flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-clin shrink-0 mt-1" />
                <div className="text-[13px] leading-relaxed">
                  <p className="text-ink font-medium">{isZh ? guide.interventionsZh[i] : item}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-line bg-surface p-6 space-y-4">
          <h2 className="font-serif text-2xl font-medium text-ink">
            {isZh ? '常见问题（Clinical FAQs）' : 'Clinical FAQs'}
          </h2>
          <div className="divide-y divide-line">
            {guide.faqs.map((faq, i) => (
              <div key={i} className="py-3.5 first:pt-0 last:pb-0">
                <h3 className="text-[14.5px] font-semibold text-ink">{faq.q}</h3>
                <p className="text-[13.5px] leading-relaxed text-ink-muted mt-1">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-alabaster/70 p-5 text-[12.5px] text-ink-muted space-y-1.5">
          <p className="font-mono font-semibold text-ink inline-flex items-center gap-1.5 mb-1">
            <FileText className="h-3.5 w-3.5" /> Primary Peer-Reviewed Citations
          </p>
          {guide.citations.map((c, i) => (
            <p key={i}>{c}</p>
          ))}
        </section>

        <div className="rounded-3xl bg-ink text-alabaster p-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-medium">
              {isZh ? `免费测算你的 ${guide.shortLabel} 与真实生物年龄` : `Calculate your ${guide.shortLabel} & PhenoAge free`}
            </h2>
            <p className="text-[13.5px] text-alabaster/75 mt-1">
              {isZh ? '纯浏览器本地计算零上传 · 支持 PDF 导入与中英文报告' : '100% on-device privacy • Local PDF & SI/US bilingual parser'}
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-alabaster px-6 py-3 text-[14px] font-semibold text-ink hover:bg-white transition-colors"
          >
            {isZh ? '立即打开计算器' : 'Launch Analyzer'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <SiteFooter locale={locale} />
    </div>
  );
}
