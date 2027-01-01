import type { Metadata } from 'next';
import { HeaderNav } from '@/components/HeaderNav';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'Privacy Policy — 隐私政策',
  description: 'VelaBio (岁衡) privacy policy: 100% on-device blood biomarker computation with zero raw lab data uploads.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-alabaster text-ink">
      <HeaderNav activePath="/legal" />
      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-12 space-y-6">
        <h1 className="font-serif text-4xl font-medium">Privacy Policy · 隐私政策</h1>
        <p className="text-[13px] font-mono text-ink-muted">Last updated: 2027-01-02</p>

        <section className="rounded-3xl border border-line bg-surface p-6 space-y-4 text-[14.5px] leading-relaxed">
          <h2 className="font-serif text-xl font-medium">1. 原始体检数据零上传承诺</h2>
          <p>
            您在岁衡 · VelaBio 中输入的全部血检指标、粘贴的报告文本以及导入的本地 PDF 文件，均<strong>100% 在您的浏览器本地内存中完成解析与计算</strong>，不会上传至我们的服务器、数据库或任何第三方 AI 接口。历史存档仅保存在您当前设备的浏览器本地存储（<code>localStorage</code>）中，可随时导出或删除。
          </p>
          <p className="text-ink-muted text-[13.5px]">
            All blood biomarker inputs, pasted lab texts, and locally imported PDF files are processed strictly on-device in your browser. Zero raw medical values are transmitted to or stored on any server.
          </p>

          <h2 className="font-serif text-xl font-medium pt-2">2. 分享链接与匿名统计</h2>
          <p>
            当您主动点击「生成隐私分享卡」时，分享链接（<code>/share</code>）仅包含日历年龄、生物年龄与五大系统综合分（0–100），不包含任何血糖、CRP、肌酐等原始检验数值或姓名。我们仅使用不追踪个人身份的页面访问统计（Vercel Web Analytics）以了解整体访问量。
          </p>

          <h2 className="font-serif text-xl font-medium pt-2">3. 商务咨询与付费核销信息</h2>
          <p>
            仅当您主动在「定价 / 诊所」页面提交合作询盘或付款核验单时，我们才会接收您自愿填写的邮箱、微信号、机构名称与支付单号尾号，用于向您发送 Pro 激活码或安排诊所试点，绝不出售或外泄给第三方。如需删除联系记录，请发送邮件至 <a href="mailto:13637632824@163.com" className="underline">13637632824@163.com</a>。
          </p>
        </section>
      </main>
      <SiteFooter locale="zh" />
    </div>
  );
}
