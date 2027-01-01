'use client';

import Link from 'next/link';
import { ShieldCheck, ArrowUpRight, Sparkles } from 'lucide-react';
import { useAppContext } from './LocaleProvider';
import type { Locale, UnitSystem } from '@/lib/clinical/types';

interface HeaderNavProps {
  locale?: Locale;
  onLocaleChange?: (next: Locale) => void;
  unitSystem?: UnitSystem;
  onUnitSystemChange?: (next: UnitSystem) => void;
  showUnitToggle?: boolean;
  activePath?: '/' | '/biomarkers' | '/pricing' | '/share' | '/legal';
}

export function HeaderNav({
  locale: propLocale,
  onLocaleChange,
  unitSystem: propUnit,
  onUnitSystemChange,
  showUnitToggle = false,
  activePath = '/',
}: HeaderNavProps) {
  const ctx = useAppContext();
  const locale = propLocale ?? ctx.locale;
  const unitSystem = propUnit ?? ctx.unitSystem;
  const isZh = locale === 'zh';

  const handleLocale = (next: Locale) => {
    if (onLocaleChange) onLocaleChange(next);
    else {
      ctx.setLocale(next);
      ctx.setUnitSystem(next === 'zh' ? 'SI' : 'US');
    }
  };

  const handleUnit = (next: UnitSystem) => {
    if (onUnitSystemChange) onUnitSystemChange(next);
    else ctx.setUnitSystem(next);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-alabaster/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-alabaster font-serif text-lg font-semibold tracking-tight transition-transform group-hover:scale-105">
            V
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-[15px] font-semibold tracking-tight text-ink">
              岁衡 <span className="text-bronze font-normal">·</span> VelaBio
            </span>
            <span className="hidden sm:inline text-[11px] text-ink-muted tracking-wide">
              {isZh ? '临床生物年龄与长寿系统' : 'Clinical Blood Age & Longevity OS'}
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1 rounded-full border border-line bg-surface p-1 text-[13px] font-medium">
          <Link
            href="/"
            className={`rounded-full px-3.5 py-1.5 transition-colors ${
              activePath === '/' ? 'bg-ink text-alabaster' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {isZh ? '分析器' : 'Analyzer'}
          </Link>
          <Link
            href="/biomarkers"
            className={`rounded-full px-3.5 py-1.5 transition-colors ${
              activePath === '/biomarkers' ? 'bg-ink text-alabaster' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {isZh ? '指标库' : 'Biomarkers'}
          </Link>
          <Link
            href="/pricing"
            className={`rounded-full px-3.5 py-1.5 transition-colors inline-flex items-center gap-1 ${
              activePath === '/pricing' ? 'bg-ink text-alabaster' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {isZh ? '定价 / 诊所' : 'Pricing'}
            <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
          </Link>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {ctx.license.active ? (
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-bronze/35 bg-bronze/12 px-2.5 py-1 text-[11px] font-semibold text-bronze">
              <Sparkles className="h-3.5 w-3.5" />
              {ctx.license.tier === 'clinic' ? (ctx.license.brand || 'Clinic') : 'PRO'}
            </span>
          ) : (
            <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-emerald-clin/25 bg-emerald-clin/8 px-2.5 py-1 text-[11px] font-medium text-emerald-clin">
              <ShieldCheck className="h-3.5 w-3.5" />
              {isZh ? '纯本地零上传' : '100% On-Device'}
            </span>
          )}

          {showUnitToggle && (
            <div
              className="flex items-center rounded-full border border-line bg-surface p-0.5 text-[11px] font-mono font-medium"
              role="group"
              aria-label="Unit system"
            >
              <button
                type="button"
                data-testid="unit-si"
                onClick={() => handleUnit('SI')}
                className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                  unitSystem === 'SI' ? 'bg-ink text-alabaster' : 'text-ink-muted hover:text-ink'
                }`}
              >
                SI
              </button>
              <button
                type="button"
                data-testid="unit-us"
                onClick={() => handleUnit('US')}
                className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                  unitSystem === 'US' ? 'bg-ink text-alabaster' : 'text-ink-muted hover:text-ink'
                }`}
              >
                US
              </button>
            </div>
          )}

          <button
            type="button"
            data-testid="locale-toggle"
            onClick={() => handleLocale(isZh ? 'en' : 'zh')}
            className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] font-medium text-ink transition-colors hover:border-ink/40 cursor-pointer"
          >
            {isZh ? 'EN' : '中文'}
          </button>
        </div>
      </div>

      {/* Compact mobile route strip */}
      <div className="flex md:hidden items-center justify-center gap-4 border-t border-line/70 bg-alabaster px-4 py-1.5 text-[12px] font-medium text-ink-muted">
        <Link href="/" className={activePath === '/' ? 'text-ink font-semibold' : ''}>
          {isZh ? '分析器' : 'Analyzer'}
        </Link>
        <Link href="/biomarkers" className={activePath === '/biomarkers' ? 'text-ink font-semibold' : ''}>
          {isZh ? '指标库' : 'Biomarkers'}
        </Link>
        <Link href="/pricing" className={activePath === '/pricing' ? 'text-ink font-semibold' : ''}>
          {isZh ? '定价与诊所' : 'Pricing'}
        </Link>
        <span className="inline-flex items-center gap-1 text-emerald-clin text-[11px]">
          <ShieldCheck className="h-3 w-3" />
          {isZh ? '零上传' : 'Local'}
        </span>
      </div>
    </header>
  );
}
