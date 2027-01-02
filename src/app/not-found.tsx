import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-alabaster text-ink flex items-center justify-center px-6">
      <div className="max-w-md w-full rounded-3xl border border-line bg-surface p-8 text-center space-y-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-bronze">
          404 · 岁衡 · VelaBio
        </p>
        <h1 className="font-serif text-3xl font-medium tracking-tight">
          没有找到这个页面
        </h1>
        <p className="text-[14px] leading-relaxed text-ink-muted">
          链接可能已经调整，请从下方入口继续测算生物年龄或查阅指标公式。
          <br />
          Page not found. Jump straight to the calculator or biomarker library below.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link
            href="/"
            className="rounded-full bg-ink text-alabaster px-5 py-2.5 text-[13px] font-medium hover:opacity-90 transition-opacity"
          >
            返回首页 / Home
          </Link>
          <Link
            href="/biomarkers"
            className="rounded-full border border-line bg-alabaster px-4 py-2.5 text-[13px] font-medium text-ink hover:border-ink/40 transition-colors"
          >
            指标库 / Biomarkers
          </Link>
          <Link
            href="/pricing"
            className="rounded-full border border-line bg-alabaster px-4 py-2.5 text-[13px] font-medium text-ink hover:border-ink/40 transition-colors"
          >
            价格 / Pricing
          </Link>
        </div>
      </div>
    </div>
  );
}
