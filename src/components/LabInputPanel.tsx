'use client';

import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  History,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { BIOMARKER_MAP, CORE_KEYS, EXTENDED_KEYS } from '@/lib/clinical/biomarkers';
import { evaluateBiomarker } from '@/lib/clinical/engine';
import { parseLabReportText, SAMPLE_CN_REPORT, SAMPLE_US_REPORT } from '@/lib/clinical/parser';
import { extractTextFromPdfLocal } from '@/lib/clinical/pdfExtract';
import { BIOMARKER_SHEET_HINTS } from '@/lib/clinical/screener';
import type {
  BiomarkerKey,
  BiomarkerValuesSi,
  Locale,
  ParsedLabField,
  SavedLabEntry,
  Sex,
  UnitSystem,
} from '@/lib/clinical/types';
import { convertForDisplay, convertFromInput, formatNumber } from '@/lib/clinical/units';

interface LabInputPanelProps {
  locale: Locale;
  unitSystem: UnitSystem;
  age: number;
  sex: Sex;
  valuesSi: BiomarkerValuesSi;
  history: SavedLabEntry[];
  onAgeChange: (age: number) => void;
  onSexChange: (sex: Sex) => void;
  onValueChange: (key: BiomarkerKey, valueSi: number | undefined) => void;
  onBulkApplySi: (patch: BiomarkerValuesSi) => void;
  onSaveSnapshot: (label: string, date: string) => void;
  onLoadSnapshot: (entry: SavedLabEntry) => void;
  onDeleteSnapshot: (id: string) => void;
  onImportHistory: (entries: SavedLabEntry[]) => void;
  requestedTab?: { tab: 'guided' | 'paste' | 'vault'; nonce: number } | null;
}

type InputTab = 'guided' | 'paste' | 'vault';

export function LabInputPanel({
  locale,
  unitSystem,
  age,
  sex,
  valuesSi,
  history,
  onAgeChange,
  onSexChange,
  onValueChange,
  onBulkApplySi,
  onSaveSnapshot,
  onLoadSnapshot,
  onDeleteSnapshot,
  onImportHistory,
  requestedTab,
}: LabInputPanelProps) {
  const isZh = locale === 'zh';
  const [tab, setTab] = useState<InputTab>('guided');
  const [isDraggingPdf, setIsDraggingPdf] = useState(false);

  useEffect(() => {
    if (requestedTab) {
      setTab(requestedTab.tab);
    }
  }, [requestedTab]);
  const [showExtended, setShowExtended] = useState(false);
  const [rawText, setRawText] = useState('');
  const [parsedPreview, setParsedPreview] = useState<ParsedLabField[] | null>(null);
  const [unmatchedCount, setUnmatchedCount] = useState(0);
  const [snapshotLabel, setSnapshotLabel] = useState('');
  const [snapshotDate, setSnapshotDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [vaultMessage, setVaultMessage] = useState('');
  const [pdfStatus, setPdfStatus] = useState('');
  const [pdfLoading, setPdfLoading] = useState(false);

  const handlePdfUpload = async (file: File | undefined) => {
    if (!file) return;
    setPdfLoading(true);
    setPdfStatus(isZh ? '正在浏览器本地读取 PDF（绝不上传）…' : 'Reading PDF locally in browser (never uploaded)…');
    try {
      const { text, pages } = await extractTextFromPdfLocal(file);
      if (text.trim().length < 20) {
        setPdfStatus(
          isZh
            ? '检测到该 PDF 可能是纯图片扫描件（不含可选文字）。建议用微信/苹果手机「实况文本」提取文字后粘贴到下方文本框。'
            : 'This PDF appears to be a scanned image with no embedded text. Copy text via iOS Live Text / OCR and paste below.'
        );
        return;
      }
      setRawText(text);
      const result = parseLabReportText(text, unitSystem);
      setParsedPreview(result.fields);
      setUnmatchedCount(result.unmatchedCount);
      setPdfStatus(
        isZh
          ? `已在本地读取 ${pages} 页 PDF，识别出 ${result.fields.length} 项指标，请核对后点击应用。`
          : `Read ${pages} PDF page(s) locally and detected ${result.fields.length} markers.`
      );
    } catch {
      setPdfStatus(
        isZh
          ? 'PDF 读取失败，请确认文件未加密，或直接复制文字粘贴。'
          : 'Failed to read PDF (ensure it is unencrypted), or paste report text below.'
      );
    } finally {
      setPdfLoading(false);
    }
  };

  const handleParse = (overrideText?: string) => {
    const text = overrideText ?? rawText;
    if (overrideText !== undefined) setRawText(overrideText);
    const result = parseLabReportText(text, unitSystem);
    setParsedPreview(result.fields);
    setUnmatchedCount(result.unmatchedCount);
  };

  const applyParsed = () => {
    if (!parsedPreview || parsedPreview.length === 0) return;
    const patch: BiomarkerValuesSi = {};
    for (const f of parsedPreview) {
      patch[f.key] = f.valueSi;
    }
    onBulkApplySi(patch);
    setParsedPreview(null);
    setTab('guided');
  };

  const exportVaultJson = () => {
    const blob = new Blob([JSON.stringify({ app: 'VelaBio', exportedAt: new Date().toISOString(), history }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `velabio-lab-vault-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importVaultJson = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed.history)) {
        onImportHistory(parsed.history);
        setVaultMessage(isZh ? `已导入 ${parsed.history.length} 条本地记录` : `Imported ${parsed.history.length} entries`);
      } else {
        setVaultMessage(isZh ? 'JSON 格式不匹配' : 'Invalid vault JSON structure');
      }
    } catch {
      setVaultMessage(isZh ? '文件读取失败' : 'Failed to read JSON file');
    }
  };

  const renderField = (key: BiomarkerKey) => {
    const def = BIOMARKER_MAP[key];
    const hint = BIOMARKER_SHEET_HINTS[key];
    const currentSi = valuesSi[key];
    const unit = unitSystem === 'SI' ? def.siUnit : def.usUnit;
    const decimals = unitSystem === 'SI' ? def.decimalsSi : def.decimalsUs;
    const displayVal =
      currentSi !== undefined
        ? Number(formatNumber(convertForDisplay(key, currentSi, unitSystem), decimals))
        : '';
    const status = currentSi !== undefined ? evaluateBiomarker(key, currentSi, sex).status : null;
    const dotClass =
      status === 'optimal'
        ? 'bg-emerald-clin'
        : status === 'normal_suboptimal'
        ? 'bg-amber-clin'
        : status === 'elevated_risk'
        ? 'bg-vermilion-clin'
        : 'bg-line';

    return (
      <label
        key={key}
        className="block rounded-xl border border-line bg-alabaster/50 px-3 py-2.5 focus-within:border-ink transition-colors"
      >
        <div className="flex items-center justify-between gap-1.5 text-[11.5px]">
          <span className="font-medium text-ink truncate inline-flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full shrink-0 ${dotClass}`} />
            {isZh ? def.nameZh : def.nameEn}
          </span>
          <span className="font-mono text-[10.5px] text-ink-muted shrink-0">{unit}</span>
        </div>
        <input
          type="number"
          step="any"
          inputMode="decimal"
          value={displayVal}
          placeholder={formatNumber(convertForDisplay(key, (def.optimalRangeSi.min + def.optimalRangeSi.max) / 2, unitSystem), decimals)}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw === '') {
              onValueChange(key, undefined);
              return;
            }
            const num = Number.parseFloat(raw);
            if (!Number.isFinite(num) || num < 0) return;
            onValueChange(key, convertFromInput(key, num, unitSystem));
          }}
          className="mt-1 w-full bg-transparent font-mono text-[15px] font-semibold text-ink tabular-nums outline-none placeholder:text-ink-muted/40"
        />
        <span className="block text-[10px] font-mono text-ink-muted/85 mt-0.5 truncate">
          {isZh ? hint.zh : hint.en}
        </span>
      </label>
    );
  };

  return (
    <section
      id="lab-input"
      className="no-print rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-[0_2px_16px_rgba(20,22,21,0.03)]"
    >
      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/80 pb-4 mb-5">
        <div className="flex items-center gap-1 rounded-full bg-surface-muted p-1 text-[12.5px] font-medium">
          <button
            type="button"
            data-testid="tab-guided"
            onClick={() => setTab('guided')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors cursor-pointer ${
              tab === 'guided' ? 'bg-ink text-alabaster' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            {isZh ? '手工录入' : 'Guided Entry'}
          </button>
          <button
            type="button"
            data-testid="tab-paste"
            onClick={() => setTab('paste')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors cursor-pointer ${
              tab === 'paste' ? 'bg-ink text-alabaster' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isZh ? '智能粘贴解析' : 'Smart Paste'}
          </button>
          <button
            type="button"
            data-testid="tab-vault"
            onClick={() => setTab('vault')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors cursor-pointer ${
              tab === 'vault' ? 'bg-ink text-alabaster' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            {isZh ? `历史档案 (${history.length})` : `Vault (${history.length})`}
          </button>
        </div>

        {/* Demographics */}
        <div className="flex items-center gap-2 text-[12px]">
          <label className="inline-flex items-center gap-1.5 rounded-full border border-line bg-alabaster px-3 py-1">
            <span className="text-ink-muted">{isZh ? '年龄' : 'Age'}</span>
            <input
              type="number"
              min={18}
              max={100}
              value={age}
              onChange={(e) => {
                const v = Number.parseInt(e.target.value, 10);
                if (Number.isFinite(v)) onAgeChange(Math.min(100, Math.max(18, v)));
              }}
              className="w-11 bg-transparent font-mono font-semibold text-ink tabular-nums outline-none text-center"
            />
          </label>

          <div className="flex rounded-full border border-line bg-alabaster p-0.5">
            <button
              type="button"
              onClick={() => onSexChange('male')}
              className={`rounded-full px-2.5 py-1 cursor-pointer ${
                sex === 'male' ? 'bg-ink text-alabaster font-medium' : 'text-ink-muted'
              }`}
            >
              {isZh ? '男' : 'M'}
            </button>
            <button
              type="button"
              onClick={() => onSexChange('female')}
              className={`rounded-full px-2.5 py-1 cursor-pointer ${
                sex === 'female' ? 'bg-ink text-alabaster font-medium' : 'text-ink-muted'
              }`}
            >
              {isZh ? '女' : 'F'}
            </button>
          </div>
        </div>
      </div>

      {/* Tab 1: Guided Entry */}
      {tab === 'guided' && (
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-bronze mb-2.5">
            {isZh ? '9 项核心 Levine PhenoAge 指标' : '9 Core Levine PhenoAge Biomarkers'}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {CORE_KEYS.map(renderField)}
          </div>

          <button
            type="button"
            onClick={() => setShowExtended((v) => !v)}
            className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-muted hover:text-ink cursor-pointer"
          >
            {showExtended ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            {isZh
              ? showExtended
                ? '收起 11 项扩展代谢/脂质/肝肾指标'
                : '展开 11 项扩展指标（解锁 TyG / ApoB / FIB-4 / HOMA-IR / NLR）'
              : showExtended
              ? 'Hide 11 Extended Markers'
              : 'Show 11 Extended Markers (unlock TyG, ApoB, FIB-4, HOMA-IR, NLR)'}
          </button>

          {showExtended && (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {EXTENDED_KEYS.map(renderField)}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Smart Bilingual Paste Parser + Drag-and-Drop PDF */}
      {tab === 'paste' && (
        <div
          className={`space-y-4 rounded-2xl transition-colors ${
            isDraggingPdf ? 'ring-2 ring-emerald-clin bg-emerald-clin/6 p-2 -m-2' : ''
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingPdf(true);
          }}
          onDragLeave={() => setIsDraggingPdf(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingPdf(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handlePdfUpload(file);
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] text-ink-muted">
              {isZh
                ? '直接粘贴医院体检文字、PDF 复制内容或 Quest/LabCorp 报告，自动识别中英文与单位（仅在浏览器本地运行）。'
                : 'Paste raw text from Quest, LabCorp, MyChart, or Chinese hospital reports. Auto-detects EN/ZH aliases & units on-device.'}
            </p>
            <div className="flex flex-wrap gap-2">
              <label className="rounded-full border border-emerald-clin/40 bg-emerald-clin/10 px-3 py-1 text-[12px] font-semibold text-emerald-clin hover:bg-emerald-clin/15 cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="h-3.5 w-3.5" />
                {pdfLoading ? (isZh ? '本地解析中…' : 'Reading…') : (isZh ? '本地导入 PDF 体检单' : 'Import Local PDF')}
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  data-testid="pdf-upload-input"
                  className="sr-only"
                  disabled={pdfLoading}
                  onChange={(e) => {
                    void handlePdfUpload(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                data-testid="load-sample-cn"
                onClick={() => handleParse(SAMPLE_CN_REPORT)}
                className="rounded-full border border-line bg-alabaster px-3 py-1 text-[12px] font-medium text-ink hover:border-ink/40 cursor-pointer"
              >
                {isZh ? '载入中文体检示例' : 'Load CN Sample'}
              </button>
              <button
                type="button"
                data-testid="load-sample-us"
                onClick={() => handleParse(SAMPLE_US_REPORT)}
                className="rounded-full border border-line bg-alabaster px-3 py-1 text-[12px] font-medium text-ink hover:border-ink/40 cursor-pointer"
              >
                {isZh ? '载入 Quest 英文示例' : 'Load Quest Sample'}
              </button>
            </div>
          </div>

          {pdfStatus && (
            <p className="rounded-xl border border-emerald-clin/25 bg-emerald-clin/8 px-3.5 py-2 text-[12px] text-ink">
              {pdfStatus}
            </p>
          )}

          <textarea
            data-testid="paste-textarea"
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={7}
            placeholder={
              isZh
                ? '例如：\n白蛋白 44.5 g/L\n空腹血糖 5.1 mmol/L\n超敏C反应蛋白 0.8 mg/L\nRDW 12.6 %'
                : 'Example:\nAlbumin: 4.5 g/dL\nFasting Glucose: 86 mg/dL\nhs-CRP: 0.6 mg/L\nRDW: 12.4 %'
            }
            className="w-full rounded-2xl border border-line bg-alabaster/60 p-3.5 font-mono text-[12.5px] text-ink outline-none focus:border-ink"
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-testid="parse-btn"
              onClick={() => handleParse()}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-alabaster hover:opacity-90 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {isZh ? '立即解析指标' : 'Parse Lab Text'}
            </button>

            {parsedPreview && parsedPreview.length > 0 && (
              <button
                type="button"
                data-testid="apply-parsed-btn"
                onClick={applyParsed}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-clin px-4 py-2 text-[13px] font-medium text-white hover:opacity-90 cursor-pointer"
              >
                {isZh ? `应用已识别的 ${parsedPreview.length} 项指标` : `Apply ${parsedPreview.length} Parsed Markers`}
              </button>
            )}
          </div>

          {parsedPreview && (
            <div className="rounded-2xl border border-line bg-alabaster/60 p-4">
              <p className="text-[12px] font-semibold text-ink mb-2">
                {isZh
                  ? `识别到 ${parsedPreview.length} 项指标（忽略 ${unmatchedCount} 行非指标文本）`
                  : `Detected ${parsedPreview.length} markers (${unmatchedCount} non-biomarker lines skipped)`}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[11.5px]">
                {parsedPreview.map((f) => {
                  const def = BIOMARKER_MAP[f.key];
                  return (
                    <div key={f.key} className="rounded-xl border border-line bg-surface px-3 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-ink">
                          {isZh ? def.nameZh : def.nameEn}
                        </span>
                        <span className="font-mono font-semibold text-emerald-clin">
                          {f.rawValue} {f.detectedUnit}
                        </span>
                      </div>
                      {f.autoUnitNote && (
                        <p className="text-[10.5px] font-mono text-ink-muted mt-0.5">{f.autoUnitNote}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Local Vault History */}
      {tab === 'vault' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-2.5">
            <label className="text-[12px] flex-1 min-w-[160px]">
              <span className="text-ink-muted block mb-1">{isZh ? '本次体检备注' : 'Snapshot Label'}</span>
              <input
                type="text"
                value={snapshotLabel}
                onChange={(e) => setSnapshotLabel(e.target.value)}
                placeholder={isZh ? '如：2027 年度三甲体检' : 'e.g. 2027 Annual Physical'}
                className="w-full rounded-xl border border-line bg-alabaster px-3 py-2 text-[13px] outline-none focus:border-ink"
              />
            </label>
            <label className="text-[12px]">
              <span className="text-ink-muted block mb-1">{isZh ? '日期' : 'Date'}</span>
              <input
                type="date"
                value={snapshotDate}
                onChange={(e) => setSnapshotDate(e.target.value)}
                className="rounded-xl border border-line bg-alabaster px-3 py-2 text-[13px] font-mono outline-none focus:border-ink"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                onSaveSnapshot(snapshotLabel.trim() || (isZh ? '未命名体检记录' : 'Blood Draw'), snapshotDate);
                setSnapshotLabel('');
                setVaultMessage(isZh ? '已安全保存至本机浏览器' : 'Saved locally to this browser');
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-alabaster hover:opacity-90 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {isZh ? '保存快照' : 'Save Snapshot'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportVaultJson}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] font-medium text-ink hover:border-ink/40 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              {isZh ? '导出 JSON 备份' : 'Export JSON'}
            </button>
            <label className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] font-medium text-ink hover:border-ink/40 cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              {isZh ? '导入 JSON 备份' : 'Import JSON'}
              <input
                type="file"
                accept="application/json"
                className="sr-only"
                onChange={(e) => importVaultJson(e.target.files?.[0])}
              />
            </label>
            {vaultMessage && <span className="text-[12px] text-emerald-clin">{vaultMessage}</span>}
          </div>

          {history.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line p-6 text-center text-[13px] text-ink-muted">
              {isZh ? '暂无本地存档。点击「保存快照」开始追踪多期衰老曲线。' : 'No saved draws yet. Save a snapshot to build your longitudinal aging trend.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {history.map((entry) => (
                <div key={entry.id} className="rounded-2xl border border-line bg-alabaster/50 p-3.5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onLoadSnapshot(entry)}
                    className="text-left flex-1 cursor-pointer"
                  >
                    <p className="text-[13px] font-semibold text-ink">{entry.label}</p>
                    <p className="text-[11px] font-mono text-ink-muted mt-0.5">
                      {entry.date}
                      {entry.phenoAge !== undefined ? ` · Bio ${entry.phenoAge.toFixed(1)}` : ''}
                    </p>
                  </button>
                  <button
                    type="button"
                    aria-label="Delete snapshot"
                    onClick={() => onDeleteSnapshot(entry.id)}
                    className="p-1.5 text-ink-muted hover:text-vermilion-clin cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
