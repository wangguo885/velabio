'use client';

import { useEffect, useState } from 'react';
import { Building2, Check, ChevronDown, Copy, KeyRound, ShieldCheck, Sparkles, X } from 'lucide-react';
import { HeaderNav } from './HeaderNav';
import { SiteFooter } from './SiteFooter';
import { useAppContext } from './LocaleProvider';

export function PricingClient() {
  const { locale, setLocale, license, refreshLicense } = useAppContext();
  const [currency, setCurrency] = useState<'CNY' | 'USD'>('CNY');
  const [checkoutStatus, setCheckoutStatus] = useState<string>('');
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  // License activation state
  const [licenseInput, setLicenseInput] = useState('');
  const [licenseMsg, setLicenseMsg] = useState('');
  const [activating, setActivating] = useState(false);

  // Manual China QR payment confirm modal
  const [qrModal, setQrModal] = useState<{
    open: boolean;
    plan: 'annual' | 'lifetime' | 'clinic';
    amountCny: number;
    wechatQrUrl: string;
    alipayQrUrl: string;
  }>({ open: false, plan: 'annual', amountCny: 128, wechatQrUrl: '', alipayQrUrl: '' });
  const [payMethod, setPayMethod] = useState<'wechat' | 'alipay' | 'other'>('wechat');
  const [payContact, setPayContact] = useState('');
  const [orderTail, setOrderTail] = useState('');
  const [payOrg, setPayOrg] = useState('');
  const [payConfirmMsg, setPayConfirmMsg] = useState('');
  const [paySubmitting, setPaySubmitting] = useState(false);
  const [copiedRemark, setCopiedRemark] = useState(false);

  // Inquiry form
  const [email, setEmail] = useState('');
  const [orgName, setOrgName] = useState('');
  const [tier, setTier] = useState<'founding_annual' | 'founding_lifetime' | 'clinic_pilot'>('clinic_pilot');
  const [inquiryMsg, setInquiryMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isZh = locale === 'zh';

  useEffect(() => {
    setCurrency(locale === 'zh' ? 'CNY' : 'USD');
  }, [locale]);

  // Verify completed Stripe Checkout return
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');
    if (params.get('checkout') === 'success' && sessionId) {
      setCheckoutStatus(isZh ? '正在向 Stripe 核验您的付款并签发激活码…' : 'Verifying Stripe payment and issuing your license…');
      fetch(`/api/checkout/verify?session_id=${encodeURIComponent(sessionId)}`)
        .then((r) => r.json())
        .then(async (data) => {
          if (data.ok) {
            setCheckoutStatus(
              isZh
                ? `支付成功，Pro 已解锁！请保存您的专属激活码（换设备可用）：${data.licenseKey}`
                : `Payment verified & Pro unlocked! Save your license key for other devices: ${data.licenseKey}`
            );
            await refreshLicense();
          } else {
            setCheckoutStatus(data.error || 'Verification failed.');
          }
        })
        .catch(() => setCheckoutStatus('Unable to verify payment right now.'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startCheckout = async (plan: 'annual' | 'lifetime') => {
    setLoadingPlan(plan);
    setCheckoutStatus('');
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, currency, locale, email: email || undefined }),
      });
      const data = await res.json();
      if ((data.mode === 'stripe' || data.mode === 'china_redirect') && data.url) {
        window.location.href = data.url;
        return;
      }
      if (data.mode === 'china_qr_manual') {
        setQrModal({
          open: true,
          plan,
          amountCny: data.priceCny || (plan === 'annual' ? 128 : 299),
          wechatQrUrl: data.wechatQrUrl || '',
          alipayQrUrl: data.alipayQrUrl || '',
        });
        setPayConfirmMsg('');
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

  const activateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setActivating(true);
    setLicenseMsg('');
    try {
      const res = await fetch('/api/license/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: licenseInput }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setLicenseMsg(isZh ? 'Pro 权益已成功激活！现在可返回分析器使用无限档案与 PDF 导出。' : 'Pro unlocked! Head back to the analyzer for unlimited vault & PDF briefs.');
        setLicenseInput('');
        await refreshLicense();
      } else {
        setLicenseMsg(data.error || (isZh ? '激活码无效' : 'Invalid key'));
      }
    } catch {
      setLicenseMsg(isZh ? '网络错误，请重试' : 'Network error');
    } finally {
      setActivating(false);
    }
  };

  const submitPayConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaySubmitting(true);
    setPayConfirmMsg('');
    try {
      const res = await fetch('/api/pay-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: qrModal.plan,
          contact: payContact,
          payMethod,
          orderTail,
          amountCny: qrModal.amountCny,
          orgName: payOrg,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setPayConfirmMsg(data.message);
        setOrderTail('');
      } else {
        setPayConfirmMsg(data.error || '提交失败，请检查填写内容');
      }
    } catch {
      setPayConfirmMsg('网络异常，请稍后再试');
    } finally {
      setPaySubmitting(false);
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

  const orderRemarkText =
    qrModal.plan === 'lifetime'
      ? 'VelaBio-终身买断-299'
      : qrModal.plan === 'clinic'
      ? 'VelaBio-诊所版-9800'
      : 'VelaBio-Pro年付-128';

  const copyOrderRemark = async () => {
    try {
      await navigator.clipboard.writeText(orderRemarkText);
      setCopiedRemark(true);
      setTimeout(() => setCopiedRemark(false), 1800);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  const activeQrUrl =
    payMethod === 'alipay'
      ? qrModal.alipayQrUrl || qrModal.wechatQrUrl
      : qrModal.wechatQrUrl || qrModal.alipayQrUrl;
  const activeQrLabel =
    payMethod === 'alipay' && qrModal.alipayQrUrl
      ? '打开支付宝扫一扫（长按可保存）'
      : '打开微信扫一扫（长按可保存）';

  const faqs = isZh
    ? [
        {
          q: '付款后多久收到激活码？',
          a: '微信或支付宝扫码并提交订单尾号后，系统会秒级通知站长企业微信，核对后将专属激活码（VB1...）发至您的邮箱或微信，通常几分钟到数小时内完成；海外 Stripe 卡付成功后会立即在页面显示激活码。',
        },
        {
          q: '换手机或电脑还能继续用吗？',
          a: '可以。妥善保存您的 VB1 激活码，在自己的新设备打开「价格」页粘贴激活即可恢复 Pro 权益。',
        },
        {
          q: '体检单和血检数值会上传到服务器吗？',
          a: '绝不上传。PDF 读取、公式计算和历史档案全部只在您的浏览器本地完成，我们服务器上不存任何个人血检值。',
        },
        {
          q: '不满意怎么退款？',
          a: 'Pro 年付与买断版均支持 14 天无理由全额退款保障，详见《退款政策》页面。',
        },
      ]
    : [
        {
          q: 'How fast do I receive my license key?',
          a: 'Stripe card payments display your VB1 license key immediately upon return. Manual WeChat/Alipay orders trigger an instant WeCom alert and are typically fulfilled within minutes to a few hours.',
        },
        {
          q: 'Can I use my Pro key on another device?',
          a: 'Yes. Keep your VB1 license key safe and paste it into the activation box on /pricing from any personal device.',
        },
        {
          q: 'Are my raw blood test results uploaded anywhere?',
          a: 'Never. PDF extraction, clinical equations, and your longitudinal history vault execute 100% client-side in your browser.',
        },
        {
          q: 'What is your refund policy?',
          a: 'We offer a 14-day full refund guarantee. See /legal/refund for details.',
        },
      ];

  const prices =
    currency === 'CNY'
      ? { annual: '¥128', lifetime: '¥299', clinic: '¥9,800', unitYear: '/年', subAnnual: '约 ¥10.7 / 月（创始早鸟价）' }
      : { annual: '$79', lifetime: '$149', clinic: '$2,400', unitYear: '/yr', subAnnual: '~$6.58 / month' };

  return (
    <div className="min-h-screen bg-alabaster text-ink">
      <HeaderNav locale={locale} onLocaleChange={setLocale} activePath="/pricing" />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-12">
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-clin/30 bg-emerald-clin/8 px-3.5 py-1 text-[11.5px] font-medium text-emerald-clin">
            <ShieldCheck className="h-3.5 w-3.5" />
            {isZh ? '支持国内微信/支付宝 & 海外卡 · 原始血检零上传' : 'Global USD & China RMB • Zero Raw Lab Upload'}
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-ink mt-4">
            {isZh ? '把年度体检报告，变成真正的长寿决策仪表盘' : '78% Less Than Function Health. Zero Raw Data Leaves Your Device.'}
          </h1>
          <p className="mt-3 text-[15.5px] text-ink-muted">
            {isZh
              ? '核心 PhenoAge 与 9 大隐藏指标永久免费。Pro 解锁无限多期追踪、完整 90 天行动方案与 PDF 医生简报。'
              : 'Core PhenoAge stays free forever. Pro & Clinic tiers unlock unlimited longitudinal tracking, full protocols, and white-label PDF briefs.'}
          </p>

          <div className="mt-5 inline-flex items-center rounded-full border border-line bg-surface p-1 text-[12px] font-mono">
            <button
              type="button"
              onClick={() => setCurrency('CNY')}
              className={`rounded-full px-4 py-1.5 cursor-pointer ${currency === 'CNY' ? 'bg-ink text-alabaster font-semibold' : 'text-ink-muted'}`}
            >
              国内 ¥ CNY
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`rounded-full px-4 py-1.5 cursor-pointer ${currency === 'USD' ? 'bg-ink text-alabaster font-semibold' : 'text-ink-muted'}`}
            >
              Global $ USD
            </button>
          </div>
        </div>

        {license.active && (
          <div className="rounded-2xl border border-emerald-clin/35 bg-emerald-clin/10 px-5 py-3.5 text-[13.5px] text-ink flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-emerald-clin">✓ {isZh ? '当前设备已激活 Pro 权益' : 'Pro Active on This Device'}</strong>
              {' · '}
              {license.tier} {license.brand ? `(${license.brand})` : ''}
              {license.expiresAt ? ` · ${isZh ? '有效期至 ' : 'Until '}${license.expiresAt.slice(0, 10)}` : ` · ${isZh ? '永久有效' : 'Lifetime'}`}
            </span>
            <button
              type="button"
              onClick={async () => {
                await fetch('/api/license/logout', { method: 'POST' });
                await refreshLicense();
              }}
              className="text-[12px] underline text-ink-muted hover:text-ink cursor-pointer"
            >
              {isZh ? '退出激活' : 'Sign out key'}
            </button>
          </div>
        )}

        {checkoutStatus && (
          <div className="rounded-2xl border border-amber-clin/35 bg-amber-clin/10 px-5 py-3.5 text-[13.5px] text-ink text-center break-all">
            {checkoutStatus}
          </div>
        )}

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          <div className="rounded-3xl border border-line bg-surface p-6 flex flex-col justify-between">
            <div>
              <p className="text-[12px] font-mono uppercase tracking-[0.12em] text-ink-muted">Free Core</p>
              <p className="font-serif text-4xl font-medium text-ink mt-2">{currency === 'CNY' ? '¥0' : '$0'}</p>
              <p className="text-[12px] text-ink-muted mt-1">{isZh ? '永久免费 · 无需注册' : 'Forever free • No signup'}</p>
              <ul className="mt-5 space-y-2.5 text-[13px] text-ink">
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? 'Levine PhenoAge 2018 完整计算' : 'Full Levine PhenoAge 2018'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '本地 PDF 导入 & 双语粘贴解析' : 'Local PDF & SI/US parser'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '9 大隐藏指标 + 隐私分享卡 PNG' : '9 indices + PNG scorecard'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '1 条个人历史档案存档' : '1 saved personal snapshot'}</li>
              </ul>
            </div>
            <a href="/" className="mt-6 block text-center rounded-full border border-line bg-alabaster py-2.5 text-[13px] font-semibold text-ink hover:border-ink">
              {isZh ? '立即免费使用' : 'Start Free'}
            </a>
          </div>

          <div className="rounded-3xl border-2 border-ink bg-ink text-alabaster p-6 flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-mono uppercase tracking-[0.12em] text-[#7BE2C1]">Pro Annual</p>
                <span className="rounded-full bg-[#7BE2C1]/20 px-2 py-0.5 text-[10.5px] font-mono text-[#7BE2C1]">
                  {isZh ? '早鸟推荐' : 'Best Value'}
                </span>
              </div>
              <p className="font-serif text-4xl font-medium mt-2">
                {prices.annual}
                <span className="text-base font-sans text-alabaster/70">{prices.unitYear}</span>
              </p>
              <p className="text-[12px] text-alabaster/70 mt-1">{prices.subAnnual}</p>
              <ul className="mt-5 space-y-2.5 text-[13px] text-alabaster/90">
                <li className="flex gap-2"><Check className="h-4 w-4 text-[#7BE2C1] shrink-0 mt-0.5" />{isZh ? '无限多期血检趋势档案' : 'Unlimited longitudinal vault'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-[#7BE2C1] shrink-0 mt-0.5" />{isZh ? '完整 5 项 90 天循证方案' : 'Full 5-lever 90-day protocol'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-[#7BE2C1] shrink-0 mt-0.5" />{isZh ? '一键导出医生复诊 PDF 简报' : 'Printable clinician PDF briefs'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-[#7BE2C1] shrink-0 mt-0.5" />{isZh ? '14 天无理由全额退款保障' : '14-day refund guarantee'}</li>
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
              {loadingPlan === 'annual' ? (isZh ? '连接中…' : 'Connecting…') : (isZh ? '立即开通 Pro 年付' : 'Get Pro Annual')}
            </button>
          </div>

          <div className="rounded-3xl border border-bronze/50 bg-surface p-6 flex flex-col justify-between">
            <div>
              <p className="text-[12px] font-mono uppercase tracking-[0.12em] text-bronze">Founding Lifetime</p>
              <p className="font-serif text-4xl font-medium text-ink mt-2">{prices.lifetime}</p>
              <p className="text-[12px] text-ink-muted mt-1">{isZh ? '一次买断 · 限量 200 席' : 'One-time • Capped at 200 seats'}</p>
              <ul className="mt-5 space-y-2.5 text-[13px] text-ink">
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '永久享有全部 Pro 功能' : 'Lifetime Pro access'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '含后续衰老时钟新算法' : 'All future aging clock models'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '优先功能反馈通道' : 'Direct roadmap priority'}</li>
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

          <div className="rounded-3xl border border-line bg-surface p-6 flex flex-col justify-between">
            <div>
              <p className="text-[12px] font-mono uppercase tracking-[0.12em] text-emerald-clin inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" /> Clinic / B2B
              </p>
              <p className="font-serif text-4xl font-medium text-ink mt-2">
                {prices.clinic}
                <span className="text-base font-sans text-ink-muted">{prices.unitYear}</span>
              </p>
              <p className="text-[12px] text-ink-muted mt-1">{isZh ? '含 50 名客户席位 + 专属品牌报告' : 'Up to 50 seats + white-label PDF'}</p>
              <ul className="mt-5 space-y-2.5 text-[13px] text-ink">
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '报告抬头自定义诊所/机构名' : 'Custom clinic branding on briefs'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '快速解读中英文 SI/US 体检单' : 'Fast SI/US batch lab triage'}</li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-clin shrink-0 mt-0.5" />{isZh ? '零原值托管，合规压力极低' : 'Zero server PHI custody'}</li>
              </ul>
            </div>
            <a href="#clinic" className="mt-6 block text-center rounded-full bg-emerald-clin py-2.5 text-[13px] font-semibold text-white hover:opacity-90">
              {isZh ? '预约诊所试点' : 'Book Clinic Pilot'}
            </a>
          </div>
        </div>

        {/* License Activation Card */}
        <section className="rounded-3xl border border-line bg-surface p-6 max-w-2xl mx-auto">
          <div className="flex items-center gap-2 mb-2">
            <KeyRound className="h-4 w-4 text-bronze" />
            <h2 className="font-serif text-xl font-medium text-ink">
              {isZh ? '已有激活码？点此解锁 Pro' : 'Already have a license key? Activate Pro'}
            </h2>
          </div>
          <form onSubmit={activateKey} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={licenseInput}
              onChange={(e) => setLicenseInput(e.target.value)}
              placeholder="VB1.eyJ0aWQiOi..."
              className="flex-1 rounded-xl border border-line bg-alabaster px-3.5 py-2.5 font-mono text-[13px] outline-none focus:border-ink"
            />
            <button
              type="submit"
              disabled={activating || !licenseInput.trim()}
              className="rounded-full bg-ink px-6 py-2.5 text-[13px] font-semibold text-alabaster hover:opacity-90 cursor-pointer disabled:opacity-50"
            >
              {activating ? (isZh ? '验证中…' : 'Checking…') : (isZh ? '立即激活' : 'Activate')}
            </button>
          </form>
          {licenseMsg && (
            <p className="mt-2.5 text-[12.5px] font-medium text-emerald-clin">{licenseMsg}</p>
          )}
        </section>

        {/* Purchase-Confidence FAQ */}
        <section className="max-w-2xl mx-auto space-y-2.5">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-ink text-center mb-4">
            {isZh ? '付款前常见问题' : 'Frequently Asked Questions'}
          </h2>
          {faqs.map((item, idx) => (
            <details
              key={idx}
              className="group rounded-2xl border border-line bg-surface px-5 py-3.5 transition-colors open:border-ink/35"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[14px] font-medium text-ink">
                <span>{item.q}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-[13px] leading-relaxed text-ink-muted">
                {item.a}
                {idx === 3 && (
                  <>
                    {' '}
                    <a href="/legal/refund" className="underline underline-offset-4 text-ink">
                      {isZh ? '查看退款政策 →' : 'View Refund Policy →'}
                    </a>
                  </>
                )}
              </p>
            </details>
          ))}
        </section>

        {/* B2B / Founding Reservation Form */}
        <section id="clinic" className="rounded-3xl border border-line bg-surface p-6 sm:p-8 max-w-2xl mx-auto">
          <h2 className="font-serif text-2xl font-medium text-ink">
            {isZh ? '预约诊所合作 / 登记创始早鸟价' : 'Book Clinic Pilot / Lock Founding Pricing'}
          </h2>
          <p className="text-[13px] text-ink-muted mt-1">
            {isZh
              ? '提交后系统会立即通过邮箱（13637632824@163.com）与企业微信通知我们，仅作意向登记，绝不自动扣款。'
              : 'Records a non-binding inquiry and notifies our team directly — zero charge.'}
          </p>

          <form onSubmit={submitInquiry} className="mt-5 space-y-3.5">
            {/* Invisible honeypot against spam bots */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-[12.5px]">
                <span className="text-ink-muted block mb-1">{isZh ? '联系邮箱 *' : 'Email Address *'}</span>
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
                  <option value="clinic_pilot">{isZh ? `长寿诊所 / 企业试点 (${prices.clinic}/年)` : `Clinic / B2B Pilot (${prices.clinic}/yr)`}</option>
                  <option value="founding_annual">{isZh ? `个人 Pro 年付 (${prices.annual}/年)` : `Pro Annual (${prices.annual}/yr)`}</option>
                  <option value="founding_lifetime">{isZh ? `创始终身买断 (${prices.lifetime})` : `Founding Lifetime (${prices.lifetime})`}</option>
                </select>
              </label>
            </div>

            <label className="block text-[12.5px]">
              <span className="text-ink-muted block mb-1">{isZh ? '机构名称 / 微信号（选填）' : 'Clinic or WeChat/Company (optional)'}</span>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder={isZh ? '如：某体检中心 / 微信号方便加好友沟通' : 'e.g. Harborview Preventive Medicine'}
                className="w-full rounded-xl border border-line bg-alabaster px-3.5 py-2.5 text-[14px] outline-none focus:border-ink"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-ink py-3 text-[14px] font-medium text-alabaster hover:opacity-90 cursor-pointer disabled:opacity-60"
            >
              {submitting ? (isZh ? '提交中…' : 'Submitting…') : (isZh ? '提交意向登记' : 'Submit Inquiry')}
            </button>

            {inquiryMsg && (
              <p className="rounded-xl bg-emerald-clin/10 px-4 py-2.5 text-[13px] font-medium text-emerald-clin text-center">
                {inquiryMsg}
              </p>
            )}
          </form>
        </section>
      </main>

      <SiteFooter locale={locale} />

      {/* China Domestic QR + Order Verification Modal */}
      {qrModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-3xl border border-line bg-alabaster p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-2xl font-medium text-ink">
                  {qrModal.plan === 'lifetime' ? '创始终身买断开通' : 'Pro 年付开通'} · ¥{qrModal.amountCny}
                </h3>
                <p className="text-[12.5px] text-ink-muted mt-0.5">
                  付款核验后，我们会将专属激活码（VB1...）发至您的邮箱或微信。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQrModal((m) => ({ ...m, open: false }))}
                className="rounded-full border border-line bg-surface p-1.5 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 3-Step Clear Guidance */}
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-line bg-surface p-2 text-center text-[11px] leading-snug text-ink-muted">
              <div>
                <span className="font-mono font-semibold text-ink block">① 扫码付款</span>
                ¥{qrModal.amountCny}
              </div>
              <div className="border-x border-line/70 px-1">
                <span className="font-mono font-semibold text-ink block">② 填尾号</span>
                单号后 4 位
              </div>
              <div>
                <span className="font-mono font-semibold text-emerald-clin block">③ 秒收发码</span>
                直发 VB1 码
              </div>
            </div>

            <form onSubmit={submitPayConfirm} className="space-y-3">
              <div className="flex gap-2 text-[12px]">
                {(['wechat', 'alipay', 'other'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPayMethod(m)}
                    className={`flex-1 rounded-full border py-2 cursor-pointer transition-colors ${
                      payMethod === m ? 'border-ink bg-ink text-alabaster font-semibold' : 'border-line bg-surface text-ink hover:border-ink/40'
                    }`}
                  >
                    {m === 'wechat' ? '微信支付' : m === 'alipay' ? '支付宝' : '先预约发码'}
                  </button>
                ))}
              </div>

              {payMethod !== 'other' && (
                activeQrUrl ? (
                  <div className="rounded-2xl border border-line bg-surface p-4 text-center space-y-2.5">
                    <img
                      src={activeQrUrl}
                      alt={payMethod === 'alipay' ? '支付宝收款码' : '微信收款码'}
                      className="w-full max-w-[230px] mx-auto rounded-2xl border border-line/70"
                    />
                    <p className={`text-[12px] font-medium ${payMethod === 'alipay' ? 'text-ink' : 'text-emerald-clin'}`}>
                      {activeQrLabel}
                    </p>
                    <button
                      type="button"
                      onClick={copyOrderRemark}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-alabaster px-3.5 py-1.5 text-[11.5px] font-mono text-ink hover:border-ink/40 cursor-pointer"
                    >
                      {copiedRemark ? <Check className="h-3.5 w-3.5 text-emerald-clin" /> : <Copy className="h-3.5 w-3.5 text-ink-muted" />}
                      {copiedRemark ? `已复制备注：${orderRemarkText}` : `复制转账备注：${orderRemarkText}`}
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-amber-clin/35 bg-amber-clin/10 p-3.5 text-[12.5px] text-ink leading-relaxed">
                    站长尚未上传微信/支付宝收款码图片。请先在下方登记您的联系方式，我们会第一时间联系您发码开通（当前<strong>不会扣款</strong>）。
                  </div>
                )
              )}

              <input
                type="text"
                required
                value={payContact}
                onChange={(e) => setPayContact(e.target.value)}
                placeholder="接收激活码的邮箱或微信号 *"
                className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13.5px] outline-none focus:border-ink"
              />
              <input
                type="text"
                required
                value={orderTail}
                onChange={(e) => setOrderTail(e.target.value)}
                placeholder={payMethod === 'other' ? '填写：预约（优先为您保留早鸟价）*' : '支付单号后 4–6 位 *'}
                className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13.5px] outline-none focus:border-ink"
              />
              {qrModal.plan === 'clinic' && (
                <input
                  type="text"
                  value={payOrg}
                  onChange={(e) => setPayOrg(e.target.value)}
                  placeholder="诊所 / 机构名称（用于报告抬头）"
                  className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13.5px] outline-none focus:border-ink"
                />
              )}

              <button
                type="submit"
                disabled={paySubmitting}
                className="w-full rounded-full bg-emerald-clin py-3 text-[13.5px] font-semibold text-white hover:opacity-90 cursor-pointer disabled:opacity-60"
              >
                {paySubmitting ? '正在通知站长…' : '提交核验并通知站长发码'}
              </button>

              {payConfirmMsg && (
                <p className="rounded-xl bg-emerald-clin/12 px-3.5 py-2.5 text-[12.5px] font-medium text-emerald-clin">
                  {payConfirmMsg}
                </p>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
