'use client';

import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import { HeaderNav } from './HeaderNav';
import { SiteFooter } from './SiteFooter';
import { useAppContext } from './LocaleProvider';
import type { BiomarkerGuideSummary } from '@/lib/clinical/types';

interface BiomarkersLibraryClientProps {
  guides: BiomarkerGuideSummary[];
}

export function BiomarkersLibraryClient({ guides }: BiomarkersLibraryClientProps) {
  const { locale } = useAppContext();
  const isZh = locale === 'zh';

  return (
    <div className="min-h-screen bg-alabaster text-ink">
      <HeaderNav activePath="/biomarkers" />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-10">
        <div className="max-w-3xl">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-bronze inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            {isZh ? '顶刊指标公式库 · Peer-Reviewed Formula Library' : 'Peer-Reviewed Formula Library · 顶刊指标公式库'}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-ink mt-2">
            {isZh ? '医院「正常」vs 长寿「最优」' : 'Hospital “Normal” vs Longevity Optimal'}
          </h1>
          <p className="mt-3 text-[16px] leading-relaxed text-ink-muted">
            {isZh
              ? '岁衡 · VelaBio 内的每一项指标和公式全部源自公开同行评议论文，拒绝黑箱打分。'
              : 'Every equation inside 岁衡 · VelaBio is transparent, reproducible, and anchored in primary clinical literature — never a black-box score.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guides.map((g) => (
            <Link
              key={g.slug}
              href={`/biomarkers/${g.slug}`}
              className="group rounded-3xl border border-line bg-surface p-6 transition-all hover:border-ink/40 hover:shadow-[0_4px_24px_rgba(20,22,21,0.06)] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-clin/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-clin">
                    {g.shortLabel}
                  </span>
                  <ArrowRight className="h-4 w-4 text-ink-muted group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
                </div>
                <h2 className="font-serif text-xl font-medium text-ink mt-3 group-hover:text-emerald-clin transition-colors">
                  {isZh ? g.titleZh : g.titleEn}
                </h2>
                <p className="text-[13px] text-ink-muted mt-1">{isZh ? g.titleEn : g.titleZh}</p>
                <p className="text-[12.5px] leading-relaxed text-ink-muted mt-3">
                  {isZh ? g.whyItMattersZh : g.metaDescriptionEn}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-line/70 flex flex-wrap justify-between gap-2 text-[11.5px] font-mono">
                <span className="text-ink-muted truncate max-w-[48%]">
                  H: {isZh ? g.hospitalNormalZh : g.hospitalNormalEn}
                </span>
                <span className="text-emerald-clin font-medium truncate max-w-[48%]">
                  OPT: {isZh ? g.longevityOptimalZh : g.longevityOptimalEn}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <SiteFooter locale={locale} />
    </div>
  );
}
