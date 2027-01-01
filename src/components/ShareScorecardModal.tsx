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

export function ShareScorecardModal({ open, onClose, report, locale }: ShareScorecardModalProps) {
  const isZh = locale === 'zh';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [aspect, setAspect] = useState<AspectMode>('portrait');
  const [privacyShield, setPrivacyShield] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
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

    const pa = report.phenoAge;
    const deltaSign = pa.phenoAgeAccel > 0 ? '+' : '';
    const accent =
      pa.phenoAgeAccel <= -1.5 ? '#0E7A5F' : pa.phenoAgeAccel <= 2.0 ? '#B45309' : '#B91C1C';
    const tierLabel = getTierLabel(pa.tier, locale);

    // Background
    ctx.fillStyle = '#F7F5F0';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#141615';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, W - 14, H - 14);

    // Header
    ctx.fillStyle = '#141615';
    ctx.fillRect(68, 60, 52, 52);
    ctx.fillStyle = '#F7F5F0';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('V', 94, 96);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#141615';
    ctx.font = 'bold 28px "Microsoft YaHei", "PingFang SC", system-ui, sans-serif';
    ctx.fillText('岁衡 · VelaBio', 136, 86);
    ctx.fillStyle = '#5A615D';
    ctx.font = '17px "Microsoft YaHei", system-ui, sans-serif';
    ctx.fillText(isZh ? '临床级生物年龄评分卡' : 'Clinical Biological Age Scorecard', 136, 112);

    // Privacy badge
    if (privacyShield) {
      ctx.fillStyle = '#E6F2EE';
      ctx.fillRect(W - 340, 66, 272, 42);
      ctx.fillStyle = '#0E7A5F';
      ctx.font = 'bold 16px "Microsoft YaHei", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isZh ? '隐私护盾已开启 · 不含化验原值' : 'Privacy Shield · No Raw Labs', W - 204, 93);
    }

    ctx.textAlign = 'left';

    if (aspect === 'portrait') {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#9A7B4F';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('LEVINE PHENOAGE 2018 · PEER-REVIEWED', 68, 212);

      ctx.fillStyle = '#141615';
      ctx.font = 'bold 168px Georgia, serif';
      ctx.fillText(pa.phenoAge.toFixed(1), 62, 378);

      ctx.fillStyle = '#5A615D';
      ctx.font = '30px "Microsoft YaHei", system-ui, sans-serif';
      ctx.fillText(isZh ? `岁（日历年龄 ${pa.chronologicalAge} 岁）` : `yrs (vs age ${pa.chronologicalAge})`, 68, 444);

      // Dynamically sized, centered delta pill (prevents clipping across fonts)
      const deltaPillText = `${deltaSign}${pa.phenoAgeAccel.toFixed(1)} yrs  |  ${pa.paceRatio.toFixed(2)}×`;
      ctx.font = 'bold 26px Consolas, monospace';
      const pillW = Math.max(300, Math.ceil(ctx.measureText(deltaPillText).width) + 56);
      ctx.fillStyle = accent;
      ctx.fillRect(68, 478, pillW, 64);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.fillText(deltaPillText, 68 + pillW / 2, 519);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#141615';
      ctx.font = 'bold 28px "Microsoft YaHei", system-ui, sans-serif';
      ctx.fillText(tierLabel, 68 + pillW + 24, 520);

      // System scores card
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(68, 594, W - 136, 484);
      ctx.strokeStyle = '#E4DFD5';
      ctx.lineWidth = 2;
      ctx.strokeRect(68, 594, W - 136, 484);

      ctx.fillStyle = '#5A615D';
      ctx.font = 'bold 19px monospace';
      ctx.fillText(isZh ? '五大系统长寿评分 (0–100)' : '5-SYSTEM LONGEVITY SCORES (0–100)', 110, 650);

      report.systemScores.forEach((sys, i) => {
        const y = 716 + i * 70;
        ctx.fillStyle = '#141615';
        ctx.font = 'bold 24px "Microsoft YaHei", system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(isZh ? sys.labelZh : sys.labelEn, 110, y);

        ctx.fillStyle = '#0E7A5F';
        ctx.font = 'bold 24px Consolas, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${sys.score}`, W - 110, y);

        // Bar bg
        ctx.fillStyle = '#ECE8DF';
        ctx.fillRect(110, y + 14, W - 220, 14);
        ctx.fillStyle = sys.score >= 85 ? '#0E7A5F' : sys.score >= 65 ? '#B45309' : '#B91C1C';
        ctx.fillRect(110, y + 14, ((W - 220) * Math.min(100, Math.max(8, sys.score))) / 100, 14);
      });

      ctx.textAlign = 'left';
      ctx.fillStyle = '#141615';
      ctx.font = '24px "Microsoft YaHei", system-ui, sans-serif';
      ctx.fillText(
        isZh
          ? `医院常规「正常」${pa.hospitalNormalCount}/${pa.totalCoreEvaluated} 项 · 击败同龄约 ${pa.cohortPercentile}%`
          : `Hospital "Normal": ${pa.hospitalNormalCount}/${pa.totalCoreEvaluated} • Beats ~${pa.cohortPercentile}% of peers`,
        68,
        1152
      );

      // Footer
      ctx.strokeStyle = '#DFDAD0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(68, 1210);
      ctx.lineTo(W - 68, 1210);
      ctx.stroke();

      ctx.fillStyle = '#5A615D';
      ctx.font = '20px "Microsoft YaHei", system-ui, sans-serif';
      ctx.fillText(isZh ? '免费测试你的真实生物年龄（纯本地计算零上传）' : 'Calculate your biological age free • 100% on-device', 68, 1265);
      ctx.fillStyle = '#141615';
      ctx.font = 'bold 26px Consolas, monospace';
      ctx.fillText('velabio.vercel.app', 68, 1304);
    } else {
      // Landscape 1200x630
      ctx.textAlign = 'left';
      ctx.fillStyle = '#9A7B4F';
      ctx.font = 'bold 16px Consolas, monospace';
      ctx.fillText('LEVINE PHENOAGE 2018', 68, 195);

      ctx.fillStyle = '#141615';
      ctx.font = 'bold 124px Georgia, serif';
      ctx.fillText(pa.phenoAge.toFixed(1), 62, 322);

      ctx.fillStyle = '#5A615D';
      ctx.font = '24px "Microsoft YaHei", system-ui, sans-serif';
      ctx.fillText(isZh ? `岁（日历年龄 ${pa.chronologicalAge}）` : `yrs vs age ${pa.chronologicalAge}`, 68, 372);

      const landText = `${deltaSign}${pa.phenoAgeAccel.toFixed(1)} yrs · ${pa.paceRatio.toFixed(2)}×`;
      ctx.font = 'bold 22px Consolas, monospace';
      const landPillW = Math.max(260, Math.ceil(ctx.measureText(landText).width) + 44);
      ctx.fillStyle = accent;
      ctx.fillRect(68, 404, landPillW, 52);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.fillText(landText, 68 + landPillW / 2, 438);
      ctx.textAlign = 'left';

      // Right card
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(620, 152, 512, 360);
      ctx.strokeStyle = '#E4DFD5';
      ctx.lineWidth = 2;
      ctx.strokeRect(620, 152, 512, 360);

      report.systemScores.forEach((sys, i) => {
        const y = 212 + i * 62;
        ctx.fillStyle = '#141615';
        ctx.font = 'bold 20px "Microsoft YaHei", system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(isZh ? sys.labelZh : sys.labelEn, 656, y);
        ctx.fillStyle = '#0E7A5F';
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${sys.score}/100`, 1096, y);
        ctx.fillStyle = '#ECE8DF';
        ctx.fillRect(656, y + 12, 440, 10);
        ctx.fillStyle = sys.score >= 85 ? '#0E7A5F' : sys.score >= 65 ? '#B45309' : '#B91C1C';
        ctx.fillRect(656, y + 12, (440 * Math.min(100, Math.max(8, sys.score))) / 100, 10);
      });

      ctx.textAlign = 'left';
      ctx.fillStyle = '#141615';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('velabio.vercel.app', 68, 566);
      ctx.fillStyle = '#5A615D';
      ctx.font = '18px "Microsoft YaHei", system-ui, sans-serif';
      ctx.fillText(isZh ? '免费 · 开源数学模型 · 零上传隐私保护' : 'Free • Peer-Reviewed Math • Zero Raw Lab Upload', 340, 566);
    }

    setPngUrl(canvas.toDataURL('image/png'));
  }, [open, aspect, privacyShield, report, locale, isZh]);

  if (!open) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://velabio.vercel.app';
  const shareUrl = `${origin}/share?${buildShareQueryParams(report, locale)}`;
  const pa = report.phenoAge;
  const deltaStr = `${pa.phenoAgeAccel > 0 ? '+' : ''}${pa.phenoAgeAccel.toFixed(1)}`;
  const captionText = isZh
    ? `刚用「岁衡 · VelaBio」跑了一遍我的体检血检（纯本地零上传），基于 Levine 2018 PhenoAge 论文公式算出生物年龄 ${pa.phenoAge.toFixed(1)} 岁（相对实际年龄 ${deltaStr} 岁，衰老速率 ${pa.paceRatio.toFixed(2)}×）。你以为的「体检正常」其实藏着很多长寿优化空间：${shareUrl}`
    : `Just ran my routine blood panel through VelaBio (100% on-device, zero upload) using the exact Levine 2018 PhenoAge formula: Biological Age ${pa.phenoAge.toFixed(1)} (${deltaStr} yrs vs age ${pa.chronologicalAge}, ${pa.paceRatio.toFixed(2)}× pace). Worth checking what "normal" labs hide: ${shareUrl}`;

  const downloadPng = () => {
    if (!pngUrl) return;
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `velabio-scorecard-${aspect}.png`;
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
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-ink/55 backdrop-blur-xs p-4">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl border border-line bg-alabaster p-5 sm:p-7 shadow-2xl">
        <div className="flex items-center justify-between border-b border-line pb-4 mb-5">
          <div>
            <h3 className="font-serif text-2xl font-medium text-ink">
              {isZh ? '导出隐私安全分享卡' : 'Export Privacy-Safe Scorecard'}
            </h3>
            <p className="text-[12.5px] text-ink-muted mt-0.5">
              {isZh ? '分享链接与默认卡片均不包含任何原始血检数值或姓名。' : 'Share links and default cards never include raw blood values or personal identity.'}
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
              className={`w-full h-auto rounded-xl border border-line/60 ${
                aspect === 'portrait' ? 'max-w-[300px]' : 'max-w-full'
              }`}
            />
          </div>

          <div className="md:col-span-6 space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAspect('portrait')}
                className={`flex-1 rounded-full border py-2 text-[12.5px] font-medium cursor-pointer ${
                  aspect === 'portrait' ? 'border-ink bg-ink text-alabaster' : 'border-line bg-surface text-ink'
                }`}
              >
                {isZh ? '竖版 1080×1350 (小红书/IG)' : 'Portrait 1080×1350 (IG/XHS)'}
              </button>
              <button
                type="button"
                onClick={() => setAspect('landscape')}
                className={`flex-1 rounded-full border py-2 text-[12.5px] font-medium cursor-pointer ${
                  aspect === 'landscape' ? 'border-ink bg-ink text-alabaster' : 'border-line bg-surface text-ink'
                }`}
              >
                {isZh ? '横版 1200×630 (X/LinkedIn)' : 'Landscape 1200×630 (X/LI)'}
              </button>
            </div>

            <label className="flex items-center justify-between rounded-2xl border border-emerald-clin/30 bg-emerald-clin/8 px-4 py-3 text-[13px] cursor-pointer">
              <span className="inline-flex items-center gap-2 font-medium text-emerald-clin">
                <ShieldCheck className="h-4 w-4" />
                {isZh ? '隐私护盾（隐藏全部原始化验数值）' : 'Privacy Shield (zero raw lab values)'}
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
              {isZh ? '下载高清 PNG 卡片' : 'Download HD PNG Scorecard'}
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

            <p className="font-mono text-[10.5px] text-ink-muted break-all bg-surface border border-line rounded-xl p-2.5">
              {shareUrl}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
