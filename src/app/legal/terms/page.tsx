import type { Metadata } from 'next';
import { HeaderNav } from '@/components/HeaderNav';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'Terms of Service — 服务条款',
  description: 'VelaBio (岁衡) terms of service and non-diagnostic medical disclaimer.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-alabaster text-ink">
      <HeaderNav activePath="/legal" />
      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-12 space-y-6">
        <h1 className="font-serif text-4xl font-medium">Terms of Service · 服务条款</h1>
        <p className="text-[13px] font-mono text-ink-muted">Last updated: 2027-01-02</p>

        <section className="rounded-3xl border border-line bg-surface p-6 space-y-4 text-[14.5px] leading-relaxed">
          <h2 className="font-serif text-xl font-medium">1. 非医疗诊断声明</h2>
          <p>
            岁衡 · VelaBio 提供的 Levine PhenoAge、CKD-EPI 2021 eGFR、TyG、ApoB 背离检测、FIB-4 及 90 天生活方式建议均基于公开同行评议医学文献，<strong>仅用于健康趋势科普与自我管理，不构成临床诊断、治疗方案或处方建议</strong>。遇到异常化验值或身体不适，请务必前往正规医院咨询执业医师。
          </p>
          <p className="text-ink-muted text-[13.5px]">
            VelaBio is strictly an educational preventive wellness tool. It does not diagnose, treat, cure, or prevent any disease and is not a substitute for licensed medical care.
          </p>

          <h2 className="font-serif text-xl font-medium pt-2">2. 授权与激活码使用</h2>
          <p>
            个人 Pro 与创始买断激活码仅供本人使用，请勿公开转售或大规模共享。诊所 / 机构版（Clinic）授权最多支持合同约定的客户席位与白标报告抬头展示。
          </p>

          <h2 className="font-serif text-xl font-medium pt-2">3. 责任限制与联系方式</h2>
          <p>
            您应自行核对从 PDF 或文本粘贴解析出的各项数值与原始纸质化验单一致。如有条款疑问，请联系 <a href="mailto:13637632824@163.com" className="underline">13637632824@163.com</a>。
          </p>
        </section>
      </main>
      <SiteFooter locale="zh" />
    </div>
  );
}
