'use client';

import { useState } from 'react';
import { Check, Copy, Gift, Handshake, Share2, Sparkles } from 'lucide-react';
import { HeaderNav } from './HeaderNav';
import { SiteFooter } from './SiteFooter';
import { useAppContext } from './LocaleProvider';

export function PressPartnerClient() {
  const { locale } = useAppContext();
  const isZh = locale === 'zh';

  const [tier, setTier] = useState<'affiliate_partner' | 'referral_reward'>('affiliate_partner');
  const [contact, setContact] = useState('');
  const [orgName, setOrgName] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);

  const badgeMd = `[![岁衡 · VelaBio](https://velabio.vercel.app/api/badge)](https://velabio.vercel.app)`;
  const badgeHtml = `<a href="https://velabio.vercel.app" target="_blank" rel="noopener"><img src="https://velabio.vercel.app/api/badge" alt="岁衡 · VelaBio — Free Levine PhenoAge Calculator" /></a>`;

  const copySnippet = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 1800);
    } catch {}
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg('');
    const normalizedEmail = contact.includes('@') ? contact.trim() : `${contact.trim().replace(/\s+/g, '')}@partner.velabio.local`;
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: normalizedEmail,
          tier,
          orgName: orgName || contact,
          locale,
          notes: `联系方式: ${contact} | ${notes}`,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setMsg(
          isZh
            ? `申请已收到（编号 ${data.referenceId}），站长企业微信已收到提醒，核实后将第一时间发放专属分销码 / 30 天 Pro 兑换码！`
            : `Received (${data.referenceId}). Our team has been alerted and will respond with your partner code or 30-day Pro reward.`
        );
        setContact('');
        setOrgName('');
        setNotes('');
      } else {
        setMsg(data.error || '提交失败，请检查联系信息');
      }
    } catch {
      setMsg(isZh ? '网络异常，请稍后再试' : 'Network error, please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-alabaster text-ink">
      <HeaderNav activePath="/pricing" />

      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-10">
        <div className="rounded-[32px] bg-[#0E1211] text-[#F7F5F0] p-7 sm:p-10 border border-white/10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5CE1B8]/35 bg-[#5CE1B8]/15 px-3 py-1 text-[11.5px] font-mono text-[#7BE2C1]">
            <Handshake className="h-3.5 w-3.5" />
            {isZh ? '创作者合作 · 分销招募 · 晒单送 Pro' : 'Creator Affiliate • Press Kit • UGC Rewards'}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium mt-4 leading-tight">
            {isZh ? '一起把「零上传体检抗衰工具」推广出去，共享 30% 实收分成' : 'Partner With VelaBio — 30% Revenue Share & Press Kit'}
          </h1>
          <p className="mt-3 text-[15px] text-[#C4C9C5] max-w-2xl leading-relaxed">
            {isZh
              ? '适合健康/营养/健身博主、小红书与抖音创作者、高端私教及体检顾问。粉丝点击即用、零隐私风险、客单清晰，每成交一单直接分你 30%。'
              : 'Built for longevity bloggers, fitness coaches, functional medicine creators, and journalists. Instant zero-upload value your audience actually trusts.'}
          </p>
        </div>

        {/* 2 Programs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-3xl border border-emerald-clin/35 bg-surface p-6 space-y-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-clin/12 text-emerald-clin">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="font-serif text-2xl font-medium text-ink">
              {isZh ? '创作者 / 私教 30% 分销计划' : '30% Affiliate Revenue Share'}
            </h2>
            <ul className="space-y-2 text-[13.5px] text-ink">
              <li>• {isZh ? '每推广 1 单 Pro 年付（¥128）→ 得 ¥38' : '$23.70 per $79/yr Pro Annual'}</li>
              <li>• {isZh ? '每推广 1 单创始买断（¥299）→ 得 ¥90' : '$44.70 per $149 Lifetime Pass'}</li>
              <li>• {isZh ? '每引荐 1 家诊所试点（¥9,800/年）→ 得 ¥2,940' : '$720 per $2,400/yr Clinic License'}</li>
              <li>• {isZh ? '免费赠送创作者专属永久 Pro 测试账号 + 全套图文视频素材' : 'Free creator Pro account + ready-to-post carousel & MP4 kit'}</li>
            </ul>
          </div>

          <div className="rounded-3xl border border-bronze/40 bg-surface p-6 space-y-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-bronze/15 text-bronze">
              <Gift className="h-5 w-5" />
            </div>
            <h2 className="font-serif text-2xl font-medium text-ink">
              {isZh ? '晒分享卡领 30 天免费 Pro' : 'Share Scorecard → 30-Day Free Pro'}
            </h2>
            <ol className="space-y-2 text-[13.5px] text-ink list-decimal pl-5">
              <li>{isZh ? '在首页生成你的「黑金暗夜隐私分享卡」（不含任何原始数值）' : 'Generate your privacy-safe Obsidian Glow scorecard on the homepage'}</li>
              <li>{isZh ? '发布至小红书、抖音、朋友圈、X 或 Reddit 并带标签 #岁衡生物年龄' : 'Post it to Xiaohongshu, X, IG, or Reddit tagging VelaBio'}</li>
              <li>{isZh ? '在下方提交帖子链接或截图说明，核实后立刻送你 30 天 Pro 激活码！' : 'Submit your post link below to receive a 30-day Pro activation key.'}</li>
            </ol>
          </div>
        </div>

        {/* Embeddable Badge */}
        <section className="rounded-3xl border border-line bg-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-medium text-ink inline-flex items-center gap-2">
                <Share2 className="h-4 w-4 text-emerald-clin" />
                {isZh ? '博主 / GitHub / Notion 可嵌入徽章' : 'Embeddable Badge for Blogs, READMEs & Notion'}
              </h2>
              <p className="text-[12.5px] text-ink-muted mt-0.5">
                {isZh ? '复制到你的健康专栏、科普文章或开源仓库，自带可点击回链。' : 'Paste into your README, blog post, or Notion longevity template.'}
              </p>
            </div>
            <img src="/api/badge" alt="VelaBio badge" className="h-6" />
          </div>

          <div className="space-y-2.5 text-[12px] font-mono">
            <div className="flex items-center gap-2 rounded-xl border border-line bg-alabaster px-3.5 py-2.5">
              <code className="flex-1 overflow-x-auto whitespace-nowrap">{badgeMd}</code>
              <button
                type="button"
                onClick={() => copySnippet(badgeMd, setCopiedMd)}
                className="shrink-0 inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-[11px] font-sans text-alabaster cursor-pointer"
              >
                {copiedMd ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedMd ? 'Copied' : 'Markdown'}
              </button>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-line bg-alabaster px-3.5 py-2.5">
              <code className="flex-1 overflow-x-auto whitespace-nowrap">{badgeHtml}</code>
              <button
                type="button"
                onClick={() => copySnippet(badgeHtml, setCopiedHtml)}
                className="shrink-0 inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-sans text-ink cursor-pointer"
              >
                {copiedHtml ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedHtml ? 'Copied' : 'HTML'}
              </button>
            </div>
          </div>
        </section>

        {/* Direct Partner / Reward Form */}
        <section id="apply" className="rounded-3xl border border-line bg-surface p-6 sm:p-8 max-w-2xl mx-auto">
          <h2 className="font-serif text-2xl font-medium text-ink">
            {isZh ? '申请分销合作 / 提交晒单领 30 天 Pro' : 'Apply as Partner / Claim 30-Day Pro Reward'}
          </h2>
          <form onSubmit={submitForm} className="mt-5 space-y-3.5">
            <div className="flex gap-2 text-[12.5px]">
              <button
                type="button"
                onClick={() => setTier('affiliate_partner')}
                className={`flex-1 rounded-full border py-2 font-medium cursor-pointer ${
                  tier === 'affiliate_partner' ? 'border-ink bg-ink text-alabaster' : 'border-line bg-alabaster text-ink'
                }`}
              >
                {isZh ? '我是博主/私教，申请 30% 分销' : 'Affiliate Partner (30%)'}
              </button>
              <button
                type="button"
                onClick={() => setTier('referral_reward')}
                className={`flex-1 rounded-full border py-2 font-medium cursor-pointer ${
                  tier === 'referral_reward' ? 'border-ink bg-ink text-alabaster' : 'border-line bg-alabaster text-ink'
                }`}
              >
                {isZh ? '已晒分享卡，领 30 天 Pro' : 'Claim UGC 30-Day Pro'}
              </button>
            </div>

            <input
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder={isZh ? '你的微信号或邮箱 *' : 'Your email or WeChat ID *'}
              className="w-full rounded-xl border border-line bg-alabaster px-3.5 py-2.5 text-[14px] outline-none focus:border-ink"
            />
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder={isZh ? '账号昵称 / 平台与粉丝量（如：小红书 8000 粉）' : 'Channel name / platform / audience size'}
              className="w-full rounded-xl border border-line bg-alabaster px-3.5 py-2.5 text-[14px] outline-none focus:border-ink"
            />
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isZh ? '晒单帖子链接，或想合作的推广方式…' : 'Post URL or partnership idea…'}
              className="w-full rounded-xl border border-line bg-alabaster px-3.5 py-2.5 text-[14px] outline-none focus:border-ink"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-emerald-clin py-3 text-[14px] font-semibold text-white hover:opacity-90 cursor-pointer disabled:opacity-60"
            >
              {submitting ? (isZh ? '提交中…' : 'Submitting…') : (isZh ? '立即提交并通知站长' : 'Submit Application')}
            </button>

            {msg && (
              <p className="rounded-xl bg-emerald-clin/12 px-4 py-2.5 text-[13px] font-medium text-emerald-clin">
                {msg}
              </p>
            )}
          </form>
        </section>
      </main>

      <SiteFooter locale={locale} />
    </div>
  );
}
