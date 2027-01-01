import type { Metadata } from 'next';
import { HeaderNav } from '@/components/HeaderNav';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy — 退款与退订政策',
  description: '14-day refund policy and cancellation instructions for VelaBio (岁衡).',
};

export default function RefundPage() {
  return (
    <div className="min-h-screen bg-alabaster text-ink">
      <HeaderNav activePath="/legal" />
      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-12 space-y-6">
        <h1 className="font-serif text-4xl font-medium">Refund Policy · 退款与退订说明</h1>
        <p className="text-[13px] font-mono text-ink-muted">Last updated: 2027-01-02</p>

        <section className="rounded-3xl border border-line bg-surface p-6 space-y-4 text-[14.5px] leading-relaxed">
          <h2 className="font-serif text-xl font-medium">1. 14 天无理由全额退款</h2>
          <p>
            无论您通过微信支付、支付宝还是海外信用卡（Stripe）购买个人 Pro 年付或创始买断版，自支付成功之日起 <strong>14 天内</strong>如不满意，均可申请 100% 全额退款。
          </p>
          <p className="text-ink-muted text-[13.5px]">
            All individual Pro Annual and Founding Lifetime purchases are covered by a 14-day no-questions-asked full refund guarantee.
          </p>

          <h2 className="font-serif text-xl font-medium pt-2">2. 退款与取消续费方式</h2>
          <p>
            请发送邮件至 <a href="mailto:13637632824@163.com" className="underline">13637632824@163.com</a>，附上您的支付方式、下单日期及核验编号（如 <code>VB-PAY-XXXXXX</code>）。我们将在 1–2 个工作日内原路退回或协助取消自动续费。
          </p>
        </section>
      </main>
      <SiteFooter locale="zh" />
    </div>
  );
}
