'use client';

import Link from 'next/link';
import { RefreshCw } from 'lucide-react';

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-alabaster text-ink flex items-center justify-center px-6">
      <div className="max-w-md w-full rounded-3xl border border-line bg-surface p-8 text-center space-y-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-bronze">
          岁衡 · VelaBio
        </p>
        <h1 className="font-serif text-3xl font-medium tracking-tight">
          页面加载出了点小状况
        </h1>
        <p className="text-[14px] leading-relaxed text-ink-muted">
          你的体检数据保存在本地浏览器中，不会丢失。点下方按钮刷新重试即可。
          <br />
          Something went wrong rendering this view. Your local lab vault is untouched.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full bg-ink text-alabaster px-5 py-2.5 text-[13px] font-medium hover:opacity-90 transition-opacity"
          >
            <RefreshCw className="h-4 w-4" />
            重新加载 / Retry
          </button>
          <Link
            href="/"
            className="rounded-full border border-line bg-alabaster px-5 py-2.5 text-[13px] font-medium text-ink hover:border-ink/40 transition-colors"
          >
            返回首页 / Home
          </Link>
        </div>
      </div>
    </div>
  );
}
