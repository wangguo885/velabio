import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { HeaderNav } from '@/components/HeaderNav';
import { decodeSharePayload, getTierLabel } from '@/lib/clinical/share';
import { getSiteUrl } from '@/lib/site';

interface SharePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ searchParams }: SharePageProps): Promise<Metadata> {
  const sp = await searchParams;
  const payload = decodeSharePayload(sp);
  const deltaSign = payload.delta > 0 ? '+' : '';
  const base = getSiteUrl();
  const ogParams = new URLSearchParams({
    age: String(payload.age),
    bio: payload.bio.toFixed(1),
    tier: payload.tier,
    m: String(payload.scores.m),
    i: String(payload.scores.i),
    c: String(payload.scores.c),
    h: String(payload.scores.h),
    r: String(payload.scores.r),
  }).toString();

  return {
    title: `PhenoAge ${payload.bio.toFixed(1)} (${deltaSign}${payload.delta.toFixed(1)} yrs vs Age ${payload.age})`,
    description: `Check this privacy-safe biological age scorecard computed with Levine PhenoAge (2018). Zero raw blood values shared.`,
    openGraph: {
      title: `Biological Age: ${payload.bio.toFixed(1)} yrs (${deltaSign}${payload.delta.toFixed(1)} vs Age ${payload.age})`,
      description: 'Computed locally with peer-reviewed Levine PhenoAge (2018). Run your own blood test free on VelaBio.',
      images: [{ url: `${base}/api/og?${ogParams}`, width: 1200, height: 630 }],
    },
  };
}

export default async function ShareScorecardPage({ searchParams }: SharePageProps) {
  const sp = await searchParams;
  const payload = decodeSharePayload(sp);
  const isZh = payload.lang === 'zh';
  const deltaSign = payload.delta > 0 ? '+' : '';
  const tierLabel = getTierLabel(payload.tier, payload.lang);
  const deltaColor =
    payload.delta <= -1.5 ? 'bg-emerald-clin text-white' : payload.delta <= 2.0 ? 'bg-amber-clin text-white' : 'bg-vermilion-clin text-white';

  const systems = [
    { label: isZh ? '代谢系统' : 'Metabolic', score: payload.scores.m },
    { label: isZh ? '炎症与免疫' : 'Inflammatory', score: payload.scores.i },
    { label: isZh ? '心血管脂质' : 'Cardiovascular', score: payload.scores.c },
    { label: isZh ? '血液衰老' : 'Hematologic', score: payload.scores.h },
    { label: isZh ? '肝肾功能' : 'Hepatorenal', score: payload.scores.r },
  ];

  return (
    <div className="min-h-screen bg-alabaster text-ink">
      <HeaderNav locale={payload.lang} activePath="/share" />

      <main className="mx-auto max-w-2xl px-4 sm:px-6 py-12">
        <div className="rounded-3xl border-2 border-ink bg-surface p-7 sm:p-10 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-bronze">
              Levine PhenoAge 2018 · Scorecard
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-clin/10 px-3 py-1 text-[11.5px] font-medium text-emerald-clin">
              <ShieldCheck className="h-3.5 w-3.5" />
              {isZh ? '不含任何原始化验数值' : 'Zero Raw Lab Values'}
            </span>
          </div>

          <div>
            <p className="font-serif text-[72px] sm:text-[88px] leading-none font-medium tracking-tight text-ink tabular-nums">
              {payload.bio.toFixed(1)}
              <span className="text-xl sm:text-2xl font-sans text-ink-muted ml-2">
                {isZh ? '岁' : 'yrs'}
              </span>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className={`rounded-full px-4 py-1.5 font-mono text-[14px] font-semibold ${deltaColor}`}>
                {deltaSign}
                {payload.delta.toFixed(1)} {isZh ? `岁（对比日历 ${payload.age} 岁）` : `yrs vs Age ${payload.age}`}
              </span>
              <span className="text-[15px] font-semibold text-ink">{tierLabel}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-alabaster/60 p-5 space-y-3.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-ink-muted">
              {isZh ? '五大系统长寿评分' : '5-System Longevity Profile'}
            </p>
            {systems.map((sys) => (
              <div key={sys.label} className="space-y-1">
                <div className="flex justify-between text-[13.5px]">
                  <span className="font-medium text-ink">{sys.label}</span>
                  <span className="font-mono font-semibold text-emerald-clin">{sys.score}/100</span>
                </div>
                <div className="h-2 rounded-full bg-line overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      sys.score >= 85 ? 'bg-emerald-clin' : sys.score >= 65 ? 'bg-amber-clin' : 'bg-vermilion-clin'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(6, sys.score))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/"
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-ink py-3.5 px-6 text-[14.5px] font-semibold text-alabaster hover:opacity-90 transition-opacity"
          >
            {isZh ? '60 秒免费测算你的真实生物年龄' : 'Calculate Your Own Biological Age Free'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
