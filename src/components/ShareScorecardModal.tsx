'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Link2, ShieldCheck, X } from 'lucide-react';
import { buildShareQueryParams, getTierLabel } from '@/lib/clinical/share';
import type { ClinicalReport, Locale } from '@/lib/clinical/types';

interface ShareScorecardModalProps {
  open: boolean;
  onClose: () => void;
  report: ClinicalReport;
  locale: Locale;
}

type AspectMode = 'portrait' | 'landscape';
type CardTheme = 'obsidian' | 'ivory';

export function ShareScorecardModal({ open, onClose, report, locale }: ShareScorecardModalProps) {
  const isZh = locale === 'zh';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [aspect, setAspect] = useState<AspectMode>('portrait');
  const [theme, setTheme] = useState<CardTheme>('obsidian');
  const [privacyShield, setPrivacyShield] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedChallenge, setCopiedChallenge] = useState(false);
  const [pngUrl, setPngUrl] = useState<string>('');

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const W = aspect === 'portrait' ? 1080 : 1200;
    const H = aspect === 'portrait' ? 1350 : 630;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dark = theme === 'obsidian';
    const pa = report.phenoAge;
    const deltaSign = pa.phenoAgeAccel > 0 ? '+' : '';
    const isYounger = pa.phenoAgeAccel <= -1.0;
    const isWarning = pa.phenoAgeAccel > 1.5;

    const accent = isYounger
      ? dark ? '#34D399' : '#0E7A5F'
      : isWarning
      ? dark ? '#F59E0B' : '#B45309'
      : dark ? '#D4AF37' : '#9A7B4F';

    const bg = dark ? '#0E1211' : '#F7F5F0';
    const fg = dark ? '#F7F5F0' : '#141615';
    const muted = dark ? '#9EA7A2' : '#5A615D';
    const panelBg = dark ? 'rgba(255,255,255,0.05)' : '#FFFFFF';
    const panelBorder = dark ? 'rgba(255,255,255,0.12)' : '#E4DFD5';
    const barTrack = dark ? 'rgba(255,255,255,0.12)' : '#ECE8DF';
    const tierLabel = getTierLabel(pa.tier, locale);

    // Base background
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial glow in Obsidian mode
    if (dark) {
      const grad = ctx.createRadialGradient(W * 0.82, H * 0.16, 40, W * 0.82, H * 0.16, W * 0.65);
      grad.addColorStop(0, isYounger ? 'rgba(16,185,129,0.28)' : isWarning ? 'rgba(245,158,11,0.24)' : 'rgba(212,175,55,0.22)');
      grad.addColorStop(1, 'rgba(14,18,17,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.14)' : '#141615';
    ctx.lineWidth = dark ? 6 : 12;
    ctx.strokeRect(dark ? 16 : 6, dark ? 16 : 6, W - (dark ? 32 : 12), H - (dark ? 32 : 12));

    // Brand mark
    ctx.fillStyle = dark ? '#F7F5F0' : '#141615';
    ctx.fillRect(68, 60, 52, 52);
    ctx.fillStyle = dark ? '#0E1211' : '#F7F5F0';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('V', 94, 96);

    ctx.textAlign = 'left';
    ctx.fillStyle = fg;
    ctx.font = 'bold 28px "Microsoft YaHei", "PingFang SC", system-ui, sans-serif';
    ctx.fillText('岁衡 · VelaBio', 136, 86);
    ctx.fillStyle = muted;
    ctx.font = '17px "Microsoft YaHei", system-ui, sans-serif';
    ctx.fillText(isZh ? '临床级生物年龄评分卡' : 'Clinical Biological Age Scorecard', 136, 112);

    if (privacyShield) {
      ctx.fillStyle = dark ? 'rgba(16,185,129,0.18)' : '#E6F2EE';
      ctx.fillRect(W - 348, 66, 280, 42);
      ctx.fillStyle = dark ? '#6EE7B7' : '#0E7A5F';
      ctx.font = 'bold 16px "Microsoft YaHei", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isZh ? '隐私护盾已开启 · 不含原值' : 'Privacy Shield · No Raw Labs', W - 208, 93);
    }

    ctx.textAlign = 'left';

    if (aspect === 'portrait') {
      // Sweeping decorative radial arc behind age
      const cx = W - 230;
      const cy = 340;
      const rad = 118;
      const startA = Math.PI * 0.75;
      const endA = startA + Math.PI * 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, startA, endA);
      ctx.strokeStyle = barTrack;
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.stroke();

      const youthNorm = Math.min(0.96, Math.max(0.14, (15 - pa.phenoAgeAccel) / 30));
      ctx.beginPath();
      ctx.arc(cx, cy, rad, startA, startA + Math.PI * 1.5 * youthNorm);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = muted;
      ctx.font = 'bold 18px Consolas, monospace';
      ctx.fillText(isZh ? '衰老速率' : 'PACE', cx, cy - 12);
      ctx.fillStyle = fg;
      ctx.font = 'bold 46px Consolas, monospace';
      ctx.fillText(`${pa.paceRatio.toFixed(2)}×`, cx, cy + 36);

      ctx.textAlign = 'left';
      ctx.fillStyle = dark ? '#D4AF37' : '#9A7B4F';
      ctx.font = 'bold 19px Consolas, monospace';
      ctx.fillText('LEVINE PHENOAGE 2018', 68, 224);

      ctx.fillStyle = fg;
      ctx.font = 'bold 162px Georgia, serif';
      ctx.fillText(pa.phenoAge.toFixed(1), 62, 384);

      ctx.fillStyle = muted;
      ctx.font = '28px "Microsoft YaHei", system-ui, sans-serif';
      ctx.fillText(isZh ? `岁（日历年龄 ${pa.chronologicalAge} 岁）` : `yrs (vs age ${pa.chronologicalAge})`, 68, 444);

      const deltaPillText = `${deltaSign}${pa.phenoAgeAccel.toFixed(1)} ${isZh ? '岁' : 'yrs'}  |  ${tierLabel}`;
      ctx.font = 'bold 26px "Microsoft YaHei", system-ui, sans-serif';
      const pillW = Math.min(W - 136, Math.max(300, Math.ceil(ctx.measureText(deltaPillText).width) + 60));
      ctx.fillStyle = accent;
      ctx.fillRect(68, 478, pillW, 64);
      ctx.fillStyle = dark ? '#061812' : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.fillText(deltaPillText, 68 + pillW / 2, 519);

      // System scores panel
      ctx.fillStyle = panelBg;
      ctx.fillRect(68, 592, W - 136, 488);
      ctx.strokeStyle = panelBorder;
      ctx.lineWidth = 2;
      ctx.strokeRect(68, 592, W - 136, 488);

      ctx.textAlign = 'left';
      ctx.fillStyle = muted;
      ctx.font = 'bold 19px Consolas, monospace';
      ctx.fillText(isZh ? '五大器官系统长寿评分 (0–100)' : '5-SYSTEM LONGEVITY SCORES (0–100)', 110, 650);

      report.systemScores.forEach((sys, i) => {
        const y = 716 + i * 70;
        ctx.fillStyle = fg;
        ctx.font = 'bold 24px "Microsoft YaHei", system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(isZh ? sys.labelZh : sys.labelEn, 110, y);

        const barColor =
          sys.score >= 85 ? (dark ? '#34D399' : '#0E7A5F') : sys.score >= 65 ? (dark ? '#F59E0B' : '#B45309') : '#EF4444';
        ctx.fillStyle = barColor;
        ctx.font = 'bold 24px Consolas, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${sys.score}`, W - 110, y);

        ctx.fillStyle = barTrack;
        ctx.fillRect(110, y + 14, W - 220, 14);
        ctx.fillStyle = barColor;
        ctx.fillRect(110, y + 14, ((W - 220) * Math.min(100, Math.max(8, sys.score))) / 100, 14);
      });

      ctx.textAlign = 'left';
      ctx.fillStyle = fg;
      ctx.font = '24px "Microsoft YaHei", system-ui, sans-serif';
      ctx.fillText(
        isZh
          ? `医院判定「正常」${pa.hospitalNormalCount}/${pa.totalCoreEvaluated} 项 · 击败同龄约 ${pa.cohortPercentile}%`
          : `Hospital "Normal": ${pa.hospitalNormalCount}/${pa.totalCoreEvaluated} • Beats ~${pa.cohortPercentile}% of peers`,
        68,
        1152
      );

      ctx.strokeStyle = panelBorder;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(68, 1208);
      ctx.lineTo(W - 68, 1208);
      ctx.stroke();

      ctx.fillStyle = muted;
      ctx.font = '20px "Microsoft YaHei", system-ui, sans-serif';
      ctx.fillText(isZh ? '免费测试你的真实生物年龄（纯本地计算零上传）' : 'Calculate your biological age free • 100% on-device', 68, 1262);
      ctx.fillStyle = dark ? '#5CE1B8' : '#141615';
      ctx.font = 'bold 27px Consolas, monospace';
      ctx.fillText('velabio.vercel.app', 68, 1302);
    } else {
      ctx.textAlign = 'left';
      ctx.fillStyle = dark ? '#D4AF37' : '#9A7B4F';
      ctx.font = 'bold 16px Consolas, monospace';
      ctx.fillText('LEVINE PHENOAGE 2018', 68, 195);

      ctx.fillStyle = fg;
      ctx.font = 'bold 124px Georgia, serif';
      ctx.fillText(pa.phenoAge.toFixed(1), 62, 322);

      ctx.fillStyle = muted;
      ctx.font = '24px "Microsoft YaHei", system-ui, sans-serif';
      ctx.fillText(isZh ? `岁（日历年龄 ${pa.chronologicalAge}）` : `yrs vs age ${pa.chronologicalAge}`, 68, 372);

      const landText = `${deltaSign}${pa.phenoAgeAccel.toFixed(1)} yrs · ${pa.paceRatio.toFixed(2)}×`;
      ctx.font = 'bold 22px Consolas, monospace';
      const landPillW = Math.max(260, Math.ceil(ctx.measureText(landText).width) + 44);
      ctx.fillStyle = accent;
      ctx.fillRect(68, 404, landPillW, 52);
      ctx.fillStyle = dark ? '#061812' : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.fillText(landText, 68 + landPillW / 2, 438);
      ctx.textAlign = 'left';

      ctx.fillStyle = panelBg;
      ctx.fillRect(620, 152, 512, 360);
      ctx.strokeStyle = panelBorder;
      ctx.lineWidth = 2;
      ctx.strokeRect(620, 152, 512, 360);

      report.systemScores.forEach((sys, i) => {
        const y = 212 + i * 62;
        const barColor =
          sys.score >= 85 ? (dark ? '#34D399' : '#0E7A5F') : sys.score >= 65 ? (dark ? '#F59E0B' : '#B45309') : '#EF4444';
        ctx.fillStyle = fg;
        ctx.font = 'bold 20px "Microsoft YaHei", system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(isZh ? sys.labelZh : sys.labelEn, 656, y);
        ctx.fillStyle = barColor;
        ctx.font = 'bold 20px Consolas, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${sys.score}/100`, 1096, y);
        ctx.fillStyle = barTrack;
        ctx.fillRect(656, y + 12, 440, 10);
        ctx.fillStyle = barColor;
        ctx.fillRect(656, y + 12, (440 * Math.min(100, Math.max(8, sys.score))) / 100, 10);
      });

      ctx.textAlign = 'left';
      ctx.fillStyle = dark ? '#5CE1B8' : '#141615';
      ctx.font = 'bold 22px Consolas, monospace';
      ctx.fillText('velabio.vercel.app', 68, 566);
      ctx.fillStyle = muted;
      ctx.font = '18px "Microsoft YaHei", system-ui, sans-serif';
      ctx.fillText(isZh ? '免费 · 开源数学模型 · 零上传隐私保护' : 'Free • Peer-Reviewed Math • Zero Raw Lab Upload', 340, 566);
    }

    setPngUrl(canvas.toDataURL('image/png'));
  }, [open, aspect, theme, privacyShield, report, locale, isZh]);

  if (!open) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://velabio.vercel.app';
  const shareUrl = `${origin}/share?${buildShareQueryParams(report, locale)}`;
  const pa = report.phenoAge;
  const deltaStr = `${pa.phenoAgeAccel > 0 ? '+' : ''}${pa.phenoAgeAccel.toFixed(1)}`;
  const captionText = isZh
    ? `刚用「岁衡 · VelaBio」跑了一遍我的体检血检（纯本地零上传），基于 Levine 2018 PhenoAge 论文公式算出生物年龄 ${pa.phenoAge.toFixed(1)} 岁（相对实际年龄 ${deltaStr} 岁，衰老速率 ${pa.paceRatio.toFixed(2)}×）。你以为的「体检正常」其实藏着很多长寿优化空间：${shareUrl}`
    : `Just ran my routine blood panel through VelaBio (100% on-device, zero upload) using the exact Levine 2018 PhenoAge formula: Biological Age ${pa.phenoAge.toFixed(1)} (${deltaStr} yrs vs age ${pa.chronologicalAge}, ${pa.paceRatio.toFixed(2)}× pace). Worth checking what "normal" labs hide: ${shareUrl}`;

  const challengeText = isZh
    ? `我刚测出自己的真实生物年龄是 ${pa.phenoAge.toFixed(1)} 岁（实际 ${pa.chronologicalAge} 岁，差值 ${deltaStr} 岁）！敢不敢把你的体检单扔进去测一下，PK 谁老得更慢？纯本地零上传 👉 ${origin}`
    : `My Levine PhenoAge just came back at ${pa.phenoAge.toFixed(1)} (${deltaStr} yrs vs age ${pa.chronologicalAge}). Zero-upload — dare to compare yours? 👉 ${origin}`;

  const downloadPng = () => {
    if (!pngUrl) return;
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `velabio-scorecard-${theme}-${aspect}.png`;
    a.click();
  };

  const copyText = async (text: string, setFlag: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setFlag(true);
      setTimeout(() => setFlag(false), 2000);
    } catch {
      setFlag(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl border border-line bg-alabaster p-5 sm:p-7 shadow-2xl">
        <div className="flex items-center justify-between border-b border-line pb-4 mb-5">
          <div>
            <h3 className="font-serif text-2xl font-medium text-ink">
              {isZh ? '导出隐私安全分享卡' : 'Export Privacy-Safe Scorecard'}
            </h3>
            <p className="text-[12.5px] text-ink-muted mt-0.5">
              {isZh ? '分享链接与默认卡片均不包含任何原始血检数值或姓名。' : 'Share links and default cards never include raw blood values or identity.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full border border-line bg-surface p-2 text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-6 flex flex-col items-center rounded-2xl border border-line bg-surface p-3">
            <canvas
              ref={canvasRef}
              data-testid="share-canvas"
              className={`w-full h-auto rounded-xl ${
                aspect === 'portrait' ? 'max-w-[300px]' : 'max-w-full'
              }`}
            />
          </div>

          <div className="md:col-span-6 space-y-3.5">
            {/* Theme toggle */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTheme('obsidian')}
                className={`flex-1 rounded-full border py-2 text-[12.5px] font-medium cursor-pointer ${
                  theme === 'obsidian' ? 'border-[#0E1211] bg-[#0E1211] text-[#5CE1B8]' : 'border-line bg-surface text-ink'
                }`}
              >
                {isZh ? '黑金暗夜奢华卡' : 'Obsidian Glow'}
              </button>
              <button
                type="button"
                onClick={() => setTheme('ivory')}
                className={`flex-1 rounded-full border py-2 text-[12.5px] font-medium cursor-pointer ${
                  theme === 'ivory' ? 'border-ink bg-ink text-alabaster' : 'border-line bg-surface text-ink'
                }`}
              >
                {isZh ? '瑞士极简白卡' : 'Swiss Ivory'}
              </button>
            </div>

            {/* Aspect toggle */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAspect('portrait')}
                className={`flex-1 rounded-full border py-2 text-[12.5px] font-medium cursor-pointer ${
                  aspect === 'portrait' ? 'border-ink bg-ink text-alabaster' : 'border-line bg-surface text-ink'
                }`}
              >
                {isZh ? '竖版 1080×1350 (小红书/IG)' : 'Portrait 1080×1350'}
              </button>
              <button
                type="button"
                onClick={() => setAspect('landscape')}
                className={`flex-1 rounded-full border py-2 text-[12.5px] font-medium cursor-pointer ${
                  aspect === 'landscape' ? 'border-ink bg-ink text-alabaster' : 'border-line bg-surface text-ink'
                }`}
              >
                {isZh ? '横版 1200×630 (X/LI)' : 'Landscape 1200×630'}
              </button>
            </div>

            <label className="flex items-center justify-between rounded-2xl border border-emerald-clin/30 bg-emerald-clin/8 px-4 py-3 text-[13px] cursor-pointer">
              <span className="inline-flex items-center gap-2 font-medium text-emerald-clin">
                <ShieldCheck className="h-4 w-4" />
                {isZh ? '隐私护盾（隐藏原始化验数值）' : 'Privacy Shield (zero raw labs)'}
              </span>
              <input
                type="checkbox"
                checked={privacyShield}
                onChange={(e) => setPrivacyShield(e.target.checked)}
                className="h-4 w-4 accent-[#0E7A5F]"
              />
            </label>

            <button
              type="button"
              onClick={downloadPng}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-[14px] font-medium text-alabaster hover:opacity-90 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              {isZh ? '下载高清 PNG 分享卡' : 'Download HD PNG Scorecard'}
            </button>

            <button
              type="button"
              onClick={() => copyText(shareUrl, setCopiedLink)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-[13px] font-medium text-ink hover:border-ink cursor-pointer"
            >
              {copiedLink ? <Check className="h-4 w-4 text-emerald-clin" /> : <Link2 className="h-4 w-4" />}
              {copiedLink ? (isZh ? '已复制分享链接' : 'Share Link Copied') : (isZh ? '复制动态 OG 分享链接' : 'Copy Dynamic OG Share Link')}
            </button>

            <button
              type="button"
              onClick={() => copyText(captionText, setCopiedCaption)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-[13px] font-medium text-ink hover:border-ink cursor-pointer"
            >
              {copiedCaption ? <Check className="h-4 w-4 text-emerald-clin" /> : <Copy className="h-4 w-4" />}
              {copiedCaption ? (isZh ? '已复制发帖文案' : 'Caption Copied') : (isZh ? '复制发帖推荐文案' : 'Copy Social Post Caption')}
            </button>

            <button
              type="button"
              onClick={() => copyText(challengeText, setCopiedChallenge)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-emerald-clin/40 bg-emerald-clin/8 px-5 py-2.5 text-[13px] font-semibold text-emerald-clin hover:bg-emerald-clin/15 cursor-pointer"
            >
              {copiedChallenge ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedChallenge ? (isZh ? '已复制群聊 PK 战书' : 'Challenge Copied') : (isZh ? '复制微信群 / 伴侣 PK 挑战文案' : 'Copy Friend PK Challenge')}
            </button>

            <a
              href="/press#apply"
              className="block text-center text-[12px] font-medium text-bronze hover:underline underline-offset-4"
            >
              {isZh ? '🎁 发小红书 / 朋友圈晒此图，可免费领 30 天 Pro →' : '🎁 Post your card to claim 30 days of free Pro →'}
            </a>

            <p className="font-mono text-[10.5px] text-ink-muted break-all bg-surface border border-line rounded-xl p-2.5">
              {shareUrl}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
