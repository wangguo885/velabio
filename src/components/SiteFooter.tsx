'use client';

import Link from 'next/link';
import type { Locale } from '@/lib/clinical/types';

export function SiteFooter({ locale }: { locale: Locale }) {
  const isZh = locale === 'zh';
  return (
    <footer className="no-print border-t border-line bg-surface/60 py-8 px-4 sm:px-6 text-[12px] text-ink-muted">
      <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p>
            © {new Date().getFullYear()} 岁衡 · VelaBio.{' '}
            {isZh ? '仅用于循证健康科普与趋势跟踪，不构成医疗诊断。' : 'Educational longevity analytics. Not a medical diagnosis.'}
          </p>
          <p className="font-mono text-[10.5px]">
            Levine (Aging 2018) · Inker (NEJM 2021) · Simental-Mendía (2008) · Sniderman (JAMA Cardiol 2019) · Sterling (Hepatology 2006)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[12px] font-medium">
          <Link href="/press" className="text-emerald-clin hover:underline underline-offset-4">
            {isZh ? '分销合作 / 晒单送Pro' : 'Affiliates & Press'}
          </Link>
          <Link href="/legal/privacy" className="hover:text-ink underline-offset-4 hover:underline">
            {isZh ? '隐私政策' : 'Privacy'}
          </Link>
          <Link href="/legal/terms" className="hover:text-ink underline-offset-4 hover:underline">
            {isZh ? '服务条款' : 'Terms'}
          </Link>
          <Link href="/legal/refund" className="hover:text-ink underline-offset-4 hover:underline">
            {isZh ? '退款说明' : 'Refunds'}
          </Link>
          <a href="mailto:13637632824@163.com" className="hover:text-ink font-mono text-[11px]">
            13637632824@163.com
          </a>
        </div>
      </div>
    </footer>
  );
}
