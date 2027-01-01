'use client';

import Link from 'next/link';
import { ArrowRight, Building2, Check, Shield } from 'lucide-react';
import type { Locale } from '@/lib/clinical/types';

export function ProAccessBanner({ locale }: { locale: Locale }) {
  const isZh = locale === 'zh';

  return (
    <section className="no-print rounded-3xl bg-ink text-alabaster p-6 sm:p-8 overflow-hidden relative">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
        <div className="lg:col-span-7 space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-alabaster/12 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.14em] text-[#7BE2C1]">
            <Shield className="h-3.5 w-3.5" />
            {isZh ? '无需 $365/年绑架式抽血会员' : 'No $365/yr Mandatory Lab Lock-In'}
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-medium leading-tight">
            {isZh
              ? '升级 岁衡 Pro：无限年度档案、季度复测提醒与医生协作报告'
              : 'VelaBio Pro: Unlimited Longitudinal Vault, Protocols & Clinician Briefs'}
          </h3>
          <p className="text-[13.5px] leading-relaxed text-alabaster/75 max-w-2xl">
            {isZh
              ? '核心 PhenoAge 计算器永久免费。相比 Function Health（$365/年，仅限美国）或 InsideTracker（$489/年），岁衡支持全球任意医院报告，$79/年即可享受纯本地隐私长寿 OS。'
              : 'Core PhenoAge stays free forever. Compared to Function Health ($365/yr, US-only) or InsideTracker ($489/yr), VelaBio works with any blood test worldwide for $79/yr with zero raw-data upload.'}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-alabaster/85 pt-1">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#7BE2C1]" />
              {isZh ? '无限多期血检趋势' : 'Unlimited Lab History'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#7BE2C1]" />
              {isZh ? '完整 90 天循证 PDF' : 'Clinician PDF Briefs'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#7BE2C1]" />
              {isZh ? '长寿诊所团队版 $2,400/年' : 'Clinic Seat Plans ($2,400/yr)'}
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
          <Link
            href="/pricing"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-alabaster px-6 py-3 text-[14px] font-semibold text-ink hover:bg-white transition-colors w-full sm:w-auto lg:w-72"
          >
            {isZh ? '查看 Pro ($79/年) 与创始方案' : 'View Pro ($79/yr) & Founding Plans'}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/pricing#clinic"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-alabaster/25 px-6 py-2.5 text-[13px] font-medium text-alabaster hover:border-alabaster/60 transition-colors w-full sm:w-auto lg:w-72"
          >
            <Building2 className="h-4 w-4" />
            {isZh ? '抗衰诊所 / 企业体检合作' : 'Longevity Clinic Pilot'}
          </Link>
        </div>
      </div>
    </section>
  );
}
