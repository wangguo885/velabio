'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { HeaderNav } from './HeaderNav';
import { SiteFooter } from './SiteFooter';
import { HeroStage } from './HeroStage';
import { AgingCulpritsCard } from './AgingCulpritsCard';
import { QuickHabitScreener } from './QuickHabitScreener';
import { LabInputPanel } from './LabInputPanel';
import { BiomarkerRangeList } from './BiomarkerRangeList';
import { WhatIfSimulator } from './WhatIfSimulator';
import { ProAccessBanner } from './ProAccessBanner';
import { useAppContext } from './LocaleProvider';
import { buildClinicalReport, calculatePhenoAge } from '@/lib/clinical/engine';
import { CLINICAL_PERSONAS } from '@/lib/clinical/presets';
import type { BiomarkerKey, BiomarkerValuesSi, SavedLabEntry, Sex } from '@/lib/clinical/types';

const LongitudinalChart = dynamic(
  () => import('./LongitudinalChart').then((m) => m.LongitudinalChart),
  {
    loading: () => (
      <div className="h-44 rounded-3xl border border-line bg-surface animate-pulse" />
    ),
  }
);

const ProtocolAndBrief = dynamic(
  () => import('./ProtocolAndBrief').then((m) => m.ProtocolAndBrief),
  {
    loading: () => (
      <div className="h-64 rounded-3xl border border-line bg-surface animate-pulse" />
    ),
  }
);

const ShareScorecardModal = dynamic(
  () => import('./ShareScorecardModal').then((m) => m.ShareScorecardModal),
  { ssr: false }
);

const STORAGE_KEY = 'velabio.vault.v1';

export function VelaBioWorkspace() {
  const { locale, unitSystem, setLocale, setUnitSystem, license } = useAppContext();
  const initialPersona = CLINICAL_PERSONAS[0];
  const [activePersonaId, setActivePersonaId] = useState<string>(initialPersona.id);
  const [age, setAge] = useState<number>(initialPersona.age);
  const [sex, setSex] = useState<Sex>(initialPersona.sex);
  const [valuesSi, setValuesSi] = useState<BiomarkerValuesSi>(initialPersona.valuesSi);
  const [userHistory, setUserHistory] = useState<SavedLabEntry[]>([]);
  const [previewSampleTrend, setPreviewSampleTrend] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [vaultNotice, setVaultNotice] = useState('');
  const [requestedTab, setRequestedTab] = useState<{ tab: 'guided' | 'paste' | 'vault'; nonce: number } | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.history)) {
          setUserHistory(parsed.history);
        }
      }
    } catch {
      // Safe fallback
    }
  }, []);

  const persistUserHistory = useCallback((next: SavedLabEntry[]) => {
    setUserHistory(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ history: next }));
    } catch {
      // Ignore quota errors
    }
  }, []);

  const report = useMemo(
    () => buildClinicalReport({ age, sex, valuesSi }),
    [age, sex, valuesSi]
  );

  const isDemoPersona = activePersonaId !== 'custom';
  const activePersona = CLINICAL_PERSONAS.find((x) => x.id === activePersonaId);

  const selectPersona = useCallback((id: string) => {
    const p = CLINICAL_PERSONAS.find((x) => x.id === id);
    if (!p) return;
    setActivePersonaId(p.id);
    setAge(p.age);
    setSex(p.sex);
    setValuesSi(p.valuesSi);
    setPreviewSampleTrend(false);
    setVaultNotice('');
  }, []);

  const jumpToInputTab = useCallback((tab: 'guided' | 'paste' | 'vault') => {
    setRequestedTab({ tab, nonce: Date.now() });
    document.getElementById('lab-input')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleOpenPaste = useCallback(() => jumpToInputTab('paste'), [jumpToInputTab]);
  const handleOpenGuided = useCallback(() => jumpToInputTab('guided'), [jumpToInputTab]);
  const handleOpenScreener = useCallback(() => {
    document.getElementById('quick-screener')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);
  const handleJumpSimulator = useCallback(() => {
    document.getElementById('simulator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);
  const handleOpenShare = useCallback(() => setShareOpen(true), []);
  const handleCloseShare = useCallback(() => setShareOpen(false), []);
  const handleSeedDemoHistory = useCallback(() => setPreviewSampleTrend(true), []);

  const handleValueChange = useCallback((key: BiomarkerKey, valueSi: number | undefined) => {
    setActivePersonaId('custom');
    setPreviewSampleTrend(false);
    setValuesSi((prev) => {
      const next = { ...prev };
      if (valueSi === undefined) delete next[key];
      else next[key] = valueSi;
      return next;
    });
  }, []);

  const handleBulkApplySi = useCallback((patch: BiomarkerValuesSi) => {
    setActivePersonaId('custom');
    setPreviewSampleTrend(false);
    setValuesSi((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSaveSnapshot = useCallback((label: string, date: string) => {
    if (!license.active && userHistory.length >= 1) {
      setVaultNotice(
        locale === 'zh'
          ? '免费版可保存 1 条个人记录。升级 Pro（¥128/年）解锁无限年度趋势档案。'
          : 'Free tier includes 1 saved snapshot. Upgrade to Pro for unlimited multi-year tracking.'
      );
      return;
    }
    const calc = calculatePhenoAge({ age, sex, valuesSi });
    const entry: SavedLabEntry = {
      id: `draw-${Date.now()}`,
      date,
      label,
      age,
      sex,
      valuesSi: { ...valuesSi },
      phenoAge: Number(calc.phenoAge.toFixed(1)),
      accel: Number(calc.phenoAgeAccel.toFixed(1)),
    };
    setVaultNotice('');
    persistUserHistory([entry, ...userHistory]);
  }, [age, license.active, locale, persistUserHistory, sex, userHistory, valuesSi]);

  const handleAgeChange = useCallback((a: number) => {
    setActivePersonaId('custom');
    setAge(a);
  }, []);

  const handleSexChange = useCallback((s: Sex) => {
    setActivePersonaId('custom');
    setSex(s);
  }, []);

  const handleLoadSnapshot = useCallback((entry: SavedLabEntry) => {
    setActivePersonaId('custom');
    setAge(entry.age);
    setSex(entry.sex);
    setValuesSi(entry.valuesSi);
  }, []);

  const handleDeleteSnapshot = useCallback((id: string) => {
    persistUserHistory(userHistory.filter((e) => e.id !== id));
  }, [persistUserHistory, userHistory]);

  const handleLocaleChange = useCallback((next: 'zh' | 'en') => {
    setLocale(next);
    if (next === 'en' && unitSystem === 'SI') setUnitSystem('US');
    if (next === 'zh' && unitSystem === 'US') setUnitSystem('SI');
  }, [setLocale, setUnitSystem, unitSystem]);

  const chartHistory =
    userHistory.length >= 2
      ? userHistory
      : isDemoPersona && activePersona && activePersona.sampleHistory.length >= 2
      ? activePersona.sampleHistory
      : previewSampleTrend
      ? CLINICAL_PERSONAS[1].sampleHistory
      : userHistory;

  const showingDemoChart = userHistory.length < 2 && chartHistory.length >= 2;
  const isZh = locale === 'zh';

  const quickNav = [
    { href: '#culprits', zh: '① 元凶拆解', en: '① Top Drivers' },
    { href: '#quick-screener', zh: '② 30秒初测', en: '② 30s Screener' },
    { href: '#lab-input', zh: '③ 导入体检单', en: '③ Import Labs' },
    { href: '#simulator', zh: '④ 逆龄时光机', en: '④ Time Machine' },
    { href: '#biomarkers-detail', zh: '⑤ 全部指标', en: '⑤ All Markers' },
    { href: '#protocol', zh: '⑥ 行动方案', en: '⑥ 90d Protocol' },
  ];

  return (
    <div className="min-h-screen bg-alabaster text-ink">
      <HeaderNav
        locale={locale}
        onLocaleChange={handleLocaleChange}
        unitSystem={unitSystem}
        onUnitSystemChange={setUnitSystem}
        showUnitToggle
        activePath="/"
      />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-5 sm:pt-7 pb-20 space-y-6 sm:space-y-8">
        {/* Dramatic Dark Obsidian Above-the-Fold Reveal Stage */}
        <HeroStage
          report={report}
          locale={locale}
          activePersonaId={activePersonaId}
          onSelectPersona={selectPersona}
          onOpenPaste={handleOpenPaste}
          onOpenGuided={handleOpenGuided}
          onOpenScreener={handleOpenScreener}
          onOpenShare={handleOpenShare}
          onJumpSimulator={handleJumpSimulator}
        />

        {/* Effortless Quick-Jump Journey Strip */}
        <nav
          aria-label="Quick navigation"
          className="no-print flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {quickNav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-full border border-line bg-surface hover:border-ink/40 px-3.5 py-1.5 text-[12px] font-medium text-ink transition-colors"
            >
              {isZh ? item.zh : item.en}
            </a>
          ))}
        </nav>

        {/* Plain-Language Top 3 Culprits + 5-System Radar */}
        <AgingCulpritsCard report={report} locale={locale} unitSystem={unitSystem} />

        {/* 30-Second No-Lab Habit Screener */}
        <QuickHabitScreener
          locale={locale}
          initialAge={age}
          initialSex={sex}
          onGoToLabImport={handleOpenPaste}
        />

        {/* Input / Smart Paste / Drag-and-Drop PDF / Vault */}
        {vaultNotice && (
          <div className="no-print rounded-2xl border border-bronze/40 bg-bronze/10 px-4 py-3 text-[13px] text-ink flex flex-wrap items-center justify-between gap-2">
            <span>{vaultNotice}</span>
            <a href="/pricing" className="font-semibold text-ink underline underline-offset-4">
              {isZh ? '立即升级 / 激活 Pro →' : 'Upgrade / Activate Pro →'}
            </a>
          </div>
        )}

        <div className="scroll-mt-24">
          <LabInputPanel
            locale={locale}
            unitSystem={unitSystem}
            age={age}
            sex={sex}
            valuesSi={valuesSi}
            history={userHistory}
            requestedTab={requestedTab}
            onAgeChange={handleAgeChange}
            onSexChange={handleSexChange}
            onValueChange={handleValueChange}
            onBulkApplySi={handleBulkApplySi}
            onSaveSnapshot={handleSaveSnapshot}
            onLoadSnapshot={handleLoadSnapshot}
            onDeleteSnapshot={handleDeleteSnapshot}
            onImportHistory={persistUserHistory}
          />
        </div>

        {/* 90-Day Interactive Time Machine */}
        <WhatIfSimulator
          age={age}
          sex={sex}
          baseValuesSi={valuesSi}
          baseReport={report}
          locale={locale}
          unitSystem={unitSystem}
        />

        {/* Filterable Derived Indices & Sex-Specific Dual-Zone Bars */}
        <div id="biomarkers-detail" className="scroll-mt-24">
          <BiomarkerRangeList
            report={report}
            locale={locale}
            unitSystem={unitSystem}
            sex={sex}
          />
        </div>

        {/* Longitudinal Trend */}
        <LongitudinalChart
          history={chartHistory}
          locale={locale}
          isDemo={showingDemoChart}
          onSeedDemoHistory={handleSeedDemoHistory}
        />

        {/* Evidence Protocol & Clinician Brief */}
        <div id="protocol" className="scroll-mt-24">
          <ProtocolAndBrief report={report} locale={locale} isDemoPersona={isDemoPersona} />
        </div>

        {/* Monetization Conversion Banner */}
        <ProAccessBanner locale={locale} />
      </main>

      <SiteFooter locale={locale} />

      {shareOpen ? (
        <ShareScorecardModal
          open={shareOpen}
          onClose={handleCloseShare}
          report={report}
          locale={locale}
        />
      ) : null}
    </div>
  );
}
