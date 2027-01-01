'use client';

import { useState } from 'react';
import { Building2, Check, ShieldCheck, Sparkles } from 'lucide-react';
import { HeaderNav } from './HeaderNav';
import type { Locale } from '@/lib/clinical/types';

export function PricingClient() {
  const [locale, setLocale] = useState<Locale>('zh');
  const [checkoutStatus, setCheckoutStatus] = useState<string>('');
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [orgName, setOrgName] = useState('');
  const [tier, setTier] = useState<'founding_annual' | 'founding_lifetime' | 'clinic_pilot'>('clinic_pilot');
  const [inquiryMsg, setInquiryMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isZh = locale === 'zh';

  const startCheckout = async (plan: 'annual' | 'lifetime') => {
    setLoadingPlan(plan);
    setCheckoutStatus('');
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, locale, email: email || undefined }),
      });
      const data = await res.json();
      if (data.mode === 'stripe' && data.url) {
        window.location.href = data.url;
        return;
      }
      setCheckoutStatus(data.message ?? (isZh ? '当前为创始内测预览模式，不产生扣款。' : 'Founding Beta Preview mode — no charge incurred.'));
      setTier(plan === 'annual' ? 'founding_annual' : 'founding_lifetime');
    } catch {
      setCheckoutStatus(isZh ? '网络请求异常，请稍后重试。' : 'Network error, please retry.');
    } finally {
      setLoadingPlan(null);
    }
  };

  const submitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setInquiryMsg('');
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, tier, orgName, locale }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setInquiryMsg(data.message);
        setEmail('');
        setOrgName('');
      } else {
        setInquiryMsg(data.error ?? (isZh ? '请填写有效邮箱地址。' : 'Please enter a valid email address.'));
      }
    } catch {
      setInquiryMsg(isZh ? '提交失败，请重试。' : 'Submission failed, please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-alabaster text-ink">
      <HeaderNav locale={locale} onLocaleChange={setLocale} activePath="/pricing" />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-12">
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-clin/30 bg-emerald-clin/8 px-3.5 py-1 text-[11.5px] font-medium text-emerald-clin">
            <ShieldCheck className="h-3.5 w-3.5" />
            {isZh ? '透明定价 · 全球可用 · 无强制抽血绑定' : 'Transparent Pricing • Global • Zero Lab Lock-In'}
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-ink mt-4">
            {isZh ? '比 Function Health 省 78%，且原始数据永不离开本机' : '78% Less Than Function Health. Zero Raw Data Leaves Your Device.'}
          </h1>
          <p className="mt-3 text-[15.5px] text-ink-muted">
            {isZh
              ? '核心 PhenoAge 与衍生公式永久免费。Pro 与诊所版提供无限档案、复测日程与白标医生简报。'
              : 'Core PhenoAge stays free forever. Pro & Clinic tiers power unlimited longitudinal tracking, PDF briefs, and multi-patient workflows.'}
          </p>
        </div>

        {checkoutStatus && (
          <div className="rounded-2xl border border-amber-clin/35 bg-amber-clin/10 px-5 py-3.5 text-[13.5px] text-ink text-center">
            {checkoutStatus}
          </div>
        )}

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {/* Free */}
          <div className="rounded-3xl border border-line bg-surface p-6 flex flex-col justify-between">
            <div>
              <p className="text-[12px] font-mono uppercase tracking-[0.12em] text-ink-muted">Free Core</p>
              <p className="font-serif text-4xl font-medium text-ink mt-2">$0</p>
              <p className="text-[12px] text-ink-muted mt-1">{isZh ? '永久免费 · 无需注册' : 'Forever free • No signup'}</p>
              <ul className="mt-5 space-y-2.5 text-[13px] text-ink">
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? 'Levine PhenoAge 2018 完整计算' : 'Full Levine PhenoAge 2018'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '中英文智能粘贴解析' : 'Bilingual SI/US paste parser'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '9 大衍生临床指数' : '9 derived clinical indices'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '隐私分享卡 PNG' : 'Privacy-safe PNG scorecard'}</li>
              </ul>
            </div>
            <a href="/" className="mt-6 block text-center rounded-full border border-line bg-alabaster py-2.5 text-[13px] font-semibold text-ink hover:border-ink">
              {isZh ? '立即免费使用' : 'Start Free'}
            </a>
          </div>

          {/* Pro Annual */}
          <div className="rounded-3xl border-2 border-ink bg-ink text-alabaster p-6 flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-mono uppercase tracking-[0.12em] text-[#7BE2C1]">Pro Annual</p>
                <span className="rounded-full bg-[#7BE2C1]/20 px-2 py-0.5 text-[10.5px] font-mono text-[#7BE2C1]">
                  {isZh ? '7天试用' : '7d Trial'}
                </span>
              </div>
              <p className="font-serif text-4xl font-medium mt-2">
                $79<span className="text-base font-sans text-alabaster/70">/{isZh ? '年' : 'yr'}</span>
              </p>
              <p className="text-[12px] text-alabaster/70 mt-1">{isZh ? '约 $6.58 / 月' : '~$6.58 / month'}</p>
              <ul className="mt-5 space-y-2.5 text-[13px] text-alabaster/90">
                <li className="flex gap-2"><Check className="h-4 w-4 text-[#7BE2C1] shrink-0 mt-0.5" />{isZh ? '无限多期血检趋势档案' : 'Unlimited longitudinal vault'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-[#7BE2C1] shrink-0 mt-0.5" />{isZh ? '完整 90 天循证 PDF 简报' : 'Printable clinician PDF briefs'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-[#7BE2C1] shrink-0 mt-0.5" />{isZh ? '跨年度指标漂移预警' : 'Multi-year drift alerts'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-[#7BE2C1] shrink-0 mt-0.5" />{isZh ? '端到端加密云备份（可选）' : 'Optional E2E encrypted backup'}</li>
              </ul>
            </div>
            <button
              type="button"
              data-testid="checkout-annual-btn"
              disabled={loadingPlan === 'annual'}
              onClick={() => startCheckout('annual')}
              className="mt-6 w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-alabaster py-2.5 text-[13px] font-semibold text-ink hover:bg-white cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {loadingPlan === 'annual' ? (isZh ? '连接中…' : 'Connecting…') : (isZh ? '开通 Pro 年付' : 'Get Pro Annual')}
            </button>
          </div>

          {/* Founding Lifetime */}
          <div className="rounded-3xl border border-bronze/50 bg-surface p-6 flex flex-col justify-between">
            <div>
              <p className="text-[12px] font-mono uppercase tracking-[0.12em] text-bronze">Founding Lifetime</p>
              <p className="font-serif text-4xl font-medium text-ink mt-2">$149</p>
              <p className="text-[12px] text-ink-muted mt-1">{isZh ? '一次买断 · 限量 200 席' : 'One-time • Capped at 200 seats'}</p>
              <ul className="mt-5 space-y-2.5 text-[13px] text-ink">
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '永久享有全部 Pro 功能' : 'Lifetime Pro access'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '含后续衰老时钟新算法' : 'All future aging clock models'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '优先功能投票权' : 'Direct roadmap priority'}</li>
              </ul>
            </div>
            <button
              type="button"
              data-testid="checkout-lifetime-btn"
              disabled={loadingPlan === 'lifetime'}
              onClick={() => startCheckout('lifetime')}
              className="mt-6 w-full rounded-full border border-ink bg-alabaster py-2.5 text-[13px] font-semibold text-ink hover:bg-ink hover:text-alabaster transition-colors cursor-pointer disabled:opacity-60"
            >
              {loadingPlan === 'lifetime' ? (isZh ? '连接中…' : 'Connecting…') : (isZh ? '锁定创始买断' : 'Lock Founding Pass')}
            </button>
          </div>

          {/* Clinic B2B */}
          <div className="rounded-3xl border border-line bg-surface p-6 flex flex-col justify-between">
            <div>
              <p className="text-[12px] font-mono uppercase tracking-[0.12em] text-emerald-clin inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" /> Clinic / B2B
              </p>
              <p className="font-serif text-4xl font-medium text-ink mt-2">
                $2,400<span className="text-base font-sans text-ink-muted">/{isZh ? '年' : 'yr'}</span>
              </p>
              <p className="text-[12px] text-ink-muted mt-1">{isZh ? '含 50 名客户席位 + 白标报告' : 'Up to 50 patient seats + white-label'}</p>
              <ul className="mt-5 space-y-2.5 text-[13px] text-ink">
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '诊所专属 Logo 与 PDF 简报' : 'Custom clinic branding on PDFs'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '批量 SI/US 报告快速解读' : 'Fast SI/US batch lab triage'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '零原值托管，合规压力极低' : 'Zero server PHI custody'}</li>
              </ul>
            </div>
            <a href="#clinic" className="mt-6 block text-center rounded-full bg-emerald-clin py-2.5 text-[13px] font-semibold text-white hover:opacity-90">
              {isZh ? '预约诊所试点' : 'Book Clinic Pilot'}
            </a>
          </div>
        </div>

        {/* Comparison Table */}
        <section className="rounded-3xl border border-line bg-surface p-6 overflow-x-auto">
          <h2 className="font-serif text-2xl font-medium text-ink mb-4">
            {isZh ? '与主流长寿平台横向对比' : 'How VelaBio Compares'}
          </h2>
          <table className="w-full text-left text-[13.5px] min-w-[600px]">
            <thead>
              <tr className="border-b border-line text-[12px] font-mono text-ink-muted">
                <th className="py-3 pr-4">{isZh ? '平台' : 'Platform'}</th>
                <th className="py-3 px-4">{isZh ? '年费' : 'Annual Price'}</th>
                <th className="py-3 px-4">{isZh ? '可用地区' : 'Region'}</th>
                <th className="py-3 px-4">{isZh ? '自带体检单' : 'BYO Existing Labs'}</th>
                <th className="py-3 pl-4">{isZh ? '隐私架构' : 'Data Privacy'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              <tr className="font-semibold bg-emerald-clin/6">
                <td className="py-3.5 pr-4 text-emerald-clin">岁衡 · VelaBio Pro</td>
                <td className="py-3.5 px-4 font-mono">$79/yr</td>
                <td className="py-3.5 px-4">{isZh ? '全球（中英双语）' : 'Global (EN + 中文)'}</td>
                <td className="py-3.5 px-4 text-emerald-clin">✓ {isZh ? '支持任意医院' : 'Any lab'}</td>
                <td className="py-3.5 pl-4 text-emerald-clin">{isZh ? '100% 本地零上传' : '100% On-Device'}</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4">Function Health</td>
                <td className="py-3.5 px-4 font-mono">$365/yr</td>
                <td className="py-3.5 px-4">{isZh ? '仅美国 (Quest)' : 'US only (Quest)'}</td>
                <td className="py-3.5 px-4 text-ink-muted">{isZh ? '需绑定会员抽血' : 'Bundled blood draw'}</td>
                <td className="py-3.5 pl-4 text-ink-muted">{isZh ? '云端托管' : 'Cloud stored'}</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4">InsideTracker</td>
                <td className="py-3.5 px-4 font-mono">$489/yr</td>
                <td className="py-3.5 px-4">{isZh ? '主要北美/欧美' : 'US / Canada focus'}</td>
                <td className="py-3.5 px-4">{isZh ? '有限支持' : 'Paid upload tier'}</td>
                <td className="py-3.5 pl-4 text-ink-muted">{isZh ? '云端托管' : 'Cloud stored'}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* B2B / Founding Reservation Form */}
        <section id="clinic" className="rounded-3xl border border-line bg-surface p-6 sm:p-8 max-w-2xl mx-auto">
          <h2 className="font-serif text-2xl font-medium text-ink">
            {isZh ? '锁定创始价格 / 预约诊所试点' : 'Lock Founding Pricing / Clinic Pilot'}
          </h2>
          <p className="text-[13px] text-ink-muted mt-1">
            {isZh
              ? '提交后仅记录非扣款意向单（绝不虚构成交收入）。Stripe 收款上线后将第一时间发送专属开通链接。'
              : 'Records a non-binding inquiry only — zero charge. We will send your private checkout or pilot onboarding link.'}
          </p>

          <form onSubmit={submitInquiry} className="mt-5 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-[12.5px]">
                <span className="text-ink-muted block mb-1">{isZh ? '商务 / 联系邮箱 *' : 'Email Address *'}</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@clinic.com"
                  className="w-full rounded-xl border border-line bg-alabaster px-3.5 py-2.5 text-[14px] outline-none focus:border-ink"
                />
              </label>

              <label className="block text-[12.5px]">
                <span className="text-ink-muted block mb-1">{isZh ? '意向方案' : 'Interest Tier'}</span>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as typeof tier)}
                  className="w-full rounded-xl border border-line bg-alabaster px-3.5 py-2.5 text-[14px] outline-none focus:border-ink"
                >
                  <option value="clinic_pilot">{isZh ? '长寿诊所 / 企业试点 ($2,400/年)' : 'Clinic / B2B Pilot ($2,400/yr)'}</option>
                  <option value="founding_annual">{isZh ? '个人 Pro 年付 ($79/年)' : 'Pro Annual ($79/yr)'}</option>
                  <option value="founding_lifetime">{isZh ? '创始终身买断 ($149)' : 'Founding Lifetime ($149)'}</option>
                </select>
              </label>
            </div>

            <label className="block text-[12.5px]">
              <span className="text-ink-muted block mb-1">{isZh ? '机构 / 诊所名称（选填）' : 'Clinic or Company Name (optional)'}</span>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder={isZh ? '如：某高端体检/预防医学中心' : 'e.g. Harborview Preventive Medicine'}
                className="w-full rounded-xl border border-line bg-alabaster px-3.5 py-2.5 text-[14px] outline-none focus:border-ink"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-ink py-3 text-[14px] font-medium text-alabaster hover:opacity-90 cursor-pointer disabled:opacity-60"
            >
              {submitting ? (isZh ? '登记中…' : 'Submitting…') : (isZh ? '提交非扣款意向登记' : 'Submit Inquiry')}
            </button>

            {inquiryMsg && (
              <p className="rounded-xl bg-emerald-clin/10 px-4 py-2.5 text-[13px] font-medium text-emerald-clin text-center">
                {inquiryMsg}
              </p>
            )}
          </form>
        </section>
      </main>
    </div>
  );
}
