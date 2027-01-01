'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ShieldCheck, Sparkles } from 'lucide-react';
import { HeaderNav } from './HeaderNav';
import { BioAgeHeroCard } from './BioAgeHeroCard';
import { LabInputPanel } from './LabInputPanel';
import { BiomarkerRangeList } from './BiomarkerRangeList';
import { WhatIfSimulator } from './WhatIfSimulator';
import { ProtocolAndBrief } from './ProtocolAndBrief';
import { LongitudinalChart } from './LongitudinalChart';
import { ShareScorecardModal } from './ShareScorecardModal';
import { ProAccessBanner } from './ProAccessBanner';
import { buildClinicalReport, calculatePhenoAge } from '@/lib/clinical/engine';
import { CLINICAL_PERSONAS } from '@/lib/clinical/presets';
import type { BiomarkerKey, BiomarkerValuesSi, Locale, SavedLabEntry, Sex, UnitSystem } from '@/lib/clinical/types';

const STORAGE_KEY = 'velabio.vault.v1';

export function VelaBioWorkspace() {
  const initialPersona = CLINICAL_PERSONAS[0];
  const [locale, setLocale] = useState<Locale>('zh');
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('SI');
  const [activePersonaId, setActivePersonaId] = useState<string>(initialPersona.id);
  const [age, setAge] = useState<number>(initialPersona.age);
  const [sex, setSex] = useState<Sex>(initialPersona.sex);
  const [valuesSi, setValuesSi] = useState<BiomarkerValuesSi>(initialPersona.valuesSi);
  const [history, setHistory] = useState<SavedLabEntry[]>(initialPersona.sampleHistory);
  const [shareOpen, setShareOpen] = useState(false);

  // Hydrate persisted vault on client
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.history) && parsed.history.length > 0) {
          setHistory(parsed.history);
        }
      }
    } catch {
      // Safe local storage fallback
    }
  }, []);

  const persistHistory = (next: SavedLabEntry[]) => {
    setHistory(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ history: next }));
    } catch {
      // Ignore quota errors
    }
  };

  const report = useMemo(
    () => buildClinicalReport({ age, sex, valuesSi }),
    [age, sex, valuesSi]
  );

  const selectPersona = (id: string) => {
    const p = CLINICAL_PERSONAS.find((x) => x.id === id);
    if (!p) return;
    setActivePersonaId(p.id);
    setAge(p.age);
    setSex(p.sex);
    setValuesSi(p.valuesSi);
    if (p.sampleHistory.length > 0) {
      persistHistory(p.sampleHistory);
    }
  };

  const handleValueChange = (key: BiomarkerKey, valueSi: number | undefined) => {
    setActivePersonaId('custom');
    setValuesSi((prev) => {
      const next = { ...prev };
      if (valueSi === undefined) delete next[key];
      else next[key] = valueSi;
      return next;
    });
  };

  const handleBulkApplySi = (patch: BiomarkerValuesSi) => {
    setActivePersonaId('custom');
    setValuesSi((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveSnapshot = (label: string, date: string) => {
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
    persistHistory([entry, ...history]);
  };

  const isZh = locale === 'zh';

  return (
    <div className="min-h-screen bg-alabaster text-ink">
      <HeaderNav
        locale={locale}
        onLocaleChange={(next) => {
          setLocale(next);
          if (next === 'en' && unitSystem === 'SI') setUnitSystem('US');
          if (next === 'zh' && unitSystem === 'US') setUnitSystem('SI');
        }}
        unitSystem={unitSystem}
        onUnitSystemChange={setUnitSystem}
        showUnitToggle
        activePath="/"
      />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-7 pb-20 space-y-6 sm:space-y-8">
        {/* Editorial Hero */}
        <section className="no-print text-center max-w-4xl mx-auto pt-2 pb-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1 text-[11.5px] font-medium text-ink-muted mb-4">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-clin" />
            <span>
              {isZh
                ? 'Levine PhenoAge 2018 · CKD-EPI 2021 · TyG · ApoB · 100% 本地计算'
                : 'Levine PhenoAge 2018 · CKD-EPI 2021 · TyG · ApoB · Zero-Upload Privacy'}
            </span>
          </div>

          <h1 className="font-serif text-[34px] sm:text-[52px] leading-[1.08] font-medium tracking-[-0.025em] text-ink">
            {isZh ? (
              <>
                体检报告显示「全部正常」？
                <br className="hidden sm:inline" />
                算一算你的真实生物年龄。
              </>
            ) : (
              <>
                Your hospital labs said “Normal”.
                <br className="hidden sm:inline" />
                Peer-reviewed science tells the real age.
              </>
            )}
          </h1>

          <p className="mt-4 text-[15px] sm:text-[17px] leading-relaxed text-ink-muted max-w-2xl mx-auto">
            {isZh
              ? '粘贴三甲医院体检单或 Quest / LabCorp 报告，60 秒内完成双区间对比、9 大隐藏衰老指标推导与 90 天逆龄方案。全程不上传任何原始数据。'
              : 'Paste any hospital blood test (Quest, LabCorp, MyChart, or SI/Chinese labs). Get your dual-zone longevity ranges, 9 derived clinical indices, and a 90-day protocol in 60 seconds.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#lab-input"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[14px] font-medium text-alabaster hover:opacity-90 transition-opacity"
            >
              <Sparkles className="h-4 w-4 text-[#7BE2C1]" />
              {isZh ? '输入或粘贴我的体检单' : 'Enter or Paste My Labs'}
            </a>
            <a
              href="#bio-age-result"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-5 py-3 text-[14px] font-medium text-ink hover:border-ink/40 transition-colors"
            >
              {isZh ? '先看样本剖析' : 'Inspect Sample Analysis'}
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>

          {/* 1-Click Persona Switcher */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {CLINICAL_PERSONAS.map((p) => {
              const active = activePersonaId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  data-testid={`persona-${p.id}`}
                  onClick={() => selectPersona(p.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'border-ink bg-ink text-alabaster shadow-sm'
                      : 'border-line bg-surface text-ink hover:border-ink/40'
                  }`}
                >
                  <span>{isZh ? p.titleZh : p.titleEn}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono ${
                      active ? 'bg-alabaster/20 text-alabaster' : 'bg-surface-muted text-ink-muted'
                    }`}
                  >
                    {isZh ? p.badgeZh : p.badgeEn}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Primary Result Hero Card */}
        <div id="bio-age-result" className="scroll-mt-20">
          <BioAgeHeroCard
            report={report}
            locale={locale}
            onOpenShare={() => setShareOpen(true)}
          />
        </div>

        {/* Input / Smart Paste / Local Vault */}
        <LabInputPanel
          locale={locale}
          unitSystem={unitSystem}
          age={age}
          sex={sex}
          valuesSi={valuesSi}
          history={history}
          onAgeChange={setAge}
          onSexChange={setSex}
          onValueChange={handleValueChange}
          onBulkApplySi={handleBulkApplySi}
          onSaveSnapshot={handleSaveSnapshot}
          onLoadSnapshot={(entry) => {
            setActivePersonaId('custom');
            setAge(entry.age);
            setSex(entry.sex);
            setValuesSi(entry.valuesSi);
          }}
          onDeleteSnapshot={(id) => persistHistory(history.filter((e) => e.id !== id))}
          onImportHistory={(entries) => persistHistory(entries)}
        />

        {/* What-If Simulator & Waterfall */}
        <WhatIfSimulator
          age={age}
          sex={sex}
          baseValuesSi={valuesSi}
          baseReport={report}
          locale={locale}
          unitSystem={unitSystem}
        />

        {/* Derived Indices & Dual-Zone Bars */}
        <BiomarkerRangeList
          report={report}
          locale={locale}
          unitSystem={unitSystem}
        />

        {/* Longitudinal Trend */}
        <LongitudinalChart
          history={history}
          locale={locale}
          onSeedDemoHistory={() => persistHistory(CLINICAL_PERSONAS[1].sampleHistory)}
        />

        {/* Evidence Protocol & Clinician Brief */}
        <ProtocolAndBrief report={report} locale={locale} />

        {/* Monetization Conversion Banner */}
        <ProAccessBanner locale={locale} />
      </main>

      <footer className="no-print border-t border-line bg-surface/60 py-8 px-4 sm:px-6 text-[12px] text-ink-muted">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-4">
          <p>
            © {new Date().getFullYear()} 岁衡 · VelaBio.{' '}
            {isZh ? '仅用于循证健康科普与趋势跟踪，不构成医疗诊断。' : 'Educational longevity analytics. Not a medical diagnosis.'}
          </p>
          <p className="font-mono text-[11px]">
            Levine (Aging 2018) · Inker (NEJM 2021) · Simental-Mendía (2008) · Sniderman (JAMA Cardiol 2019) · Sterling (Hepatology 2006)
          </p>
        </div>
      </footer>

      <ShareScorecardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        report={report}
        locale={locale}
      />
    </div>
  );
}
