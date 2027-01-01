'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ShieldCheck, Sparkles } from 'lucide-react';
import { HeaderNav } from './HeaderNav';
import { SiteFooter } from './SiteFooter';
import { BioAgeHeroCard } from './BioAgeHeroCard';
import { LabInputPanel } from './LabInputPanel';
import { BiomarkerRangeList } from './BiomarkerRangeList';
import { WhatIfSimulator } from './WhatIfSimulator';
import { ProtocolAndBrief } from './ProtocolAndBrief';
import { LongitudinalChart } from './LongitudinalChart';
import { ShareScorecardModal } from './ShareScorecardModal';
import { ProAccessBanner } from './ProAccessBanner';
import { useAppContext } from './LocaleProvider';
import { buildClinicalReport, calculatePhenoAge } from '@/lib/clinical/engine';
import { CLINICAL_PERSONAS } from '@/lib/clinical/presets';
import type { BiomarkerKey, BiomarkerValuesSi, SavedLabEntry, Sex } from '@/lib/clinical/types';

const STORAGE_KEY = 'velabio.vault.v1';

export function VelaBioWorkspace() {
  const { locale, unitSystem, setLocale, setUnitSystem, license } = useAppContext();
  const initialPersona = CLINICAL_PERSONAS[0];
  const [activePersonaId, setActivePersonaId] = useState<string>(initialPersona.id);
  const [age, setAge] = useState<number>(initialPersona.age);
  const [sex, setSex] = useState<Sex>(initialPersona.sex);
  const [valuesSi, setValuesSi] = useState<BiomarkerValuesSi>(initialPersona.valuesSi);
  // Strictly separate user's real saved vault from demo persona histories (prevents data loss!)
  const [userHistory, setUserHistory] = useState<SavedLabEntry[]>([]);
  const [previewSampleTrend, setPreviewSampleTrend] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [vaultNotice, setVaultNotice] = useState('');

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
      // Safe local storage fallback
    }
  }, []);

  const persistUserHistory = (next: SavedLabEntry[]) => {
    setUserHistory(next);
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

  const isDemoPersona = activePersonaId !== 'custom';
  const activePersona = CLINICAL_PERSONAS.find((x) => x.id === activePersonaId);

  const selectPersona = (id: string) => {
    const p = CLINICAL_PERSONAS.find((x) => x.id === id);
    if (!p) return;
    setActivePersonaId(p.id);
    setAge(p.age);
    setSex(p.sex);
    setValuesSi(p.valuesSi);
    setPreviewSampleTrend(false);
    setVaultNotice('');
    // NEVER modify userHistory or localStorage here!
  };

  const handleValueChange = (key: BiomarkerKey, valueSi: number | undefined) => {
    setActivePersonaId('custom');
    setPreviewSampleTrend(false);
    setValuesSi((prev) => {
      const next = { ...prev };
      if (valueSi === undefined) delete next[key];
      else next[key] = valueSi;
      return next;
    });
  };

  const handleBulkApplySi = (patch: BiomarkerValuesSi) => {
    setActivePersonaId('custom');
    setPreviewSampleTrend(false);
    setValuesSi((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveSnapshot = (label: string, date: string) => {
    // Free tier allows 1 personal saved record; Pro/Lifetime/Clinic unlocks unlimited vault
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
  };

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
              ? '支持上传 PDF 或粘贴三甲医院体检单、Quest / LabCorp 报告，60 秒完成双区间对比、9 大隐藏指标推导与 90 天逆龄方案。全程不上传任何原始数据。'
              : 'Drop a local PDF or paste any hospital blood test (Quest, LabCorp, MyChart, or SI/Chinese labs). Dual-zone ranges, 9 derived indices & 90-day protocol in 60 seconds.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#lab-input"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[14px] font-medium text-alabaster hover:opacity-90 transition-opacity"
            >
              <Sparkles className="h-4 w-4 text-[#7BE2C1]" />
              {isZh ? '导入 PDF / 粘贴体检单' : 'Import PDF / Paste Labs'}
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

        {/* Input / Smart Paste / Local PDF / Personal Vault */}
        {vaultNotice && (
          <div className="no-print rounded-2xl border border-bronze/40 bg-bronze/10 px-4 py-3 text-[13px] text-ink flex flex-wrap items-center justify-between gap-2">
            <span>{vaultNotice}</span>
            <a href="/pricing" className="font-semibold text-ink underline underline-offset-4">
              {isZh ? '立即升级 / 激活 Pro →' : 'Upgrade / Activate Pro →'}
            </a>
          </div>
        )}

        <LabInputPanel
          locale={locale}
          unitSystem={unitSystem}
          age={age}
          sex={sex}
          valuesSi={valuesSi}
          history={userHistory}
          onAgeChange={(a) => {
            setActivePersonaId('custom');
            setAge(a);
          }}
          onSexChange={(s) => {
            setActivePersonaId('custom');
            setSex(s);
          }}
          onValueChange={handleValueChange}
          onBulkApplySi={handleBulkApplySi}
          onSaveSnapshot={handleSaveSnapshot}
          onLoadSnapshot={(entry) => {
            setActivePersonaId('custom');
            setAge(entry.age);
            setSex(entry.sex);
            setValuesSi(entry.valuesSi);
          }}
          onDeleteSnapshot={(id) => persistUserHistory(userHistory.filter((e) => e.id !== id))}
          onImportHistory={(entries) => persistUserHistory(entries)}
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

        {/* Derived Indices & Sex-Specific Dual-Zone Bars */}
        <BiomarkerRangeList
          report={report}
          locale={locale}
          unitSystem={unitSystem}
          sex={sex}
        />

        {/* Longitudinal Trend (Strictly separated from demo overwriting) */}
        <LongitudinalChart
          history={chartHistory}
          locale={locale}
          isDemo={showingDemoChart}
          onSeedDemoHistory={() => setPreviewSampleTrend(true)}
        />

        {/* Evidence Protocol & Clinician Brief */}
        <ProtocolAndBrief report={report} locale={locale} isDemoPersona={isDemoPersona} />

        {/* Monetization Conversion Banner */}
        <ProAccessBanner locale={locale} />
      </main>

      <SiteFooter locale={locale} />

      <ShareScorecardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        report={report}
        locale={locale}
      />
    </div>
  );
}
