import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, FileText } from 'lucide-react';
import { HeaderNav } from '@/components/HeaderNav';
import { BIOMARKER_GUIDES, GUIDE_BY_SLUG } from '@/lib/clinical/biomarkers';
import { getSiteUrl } from '@/lib/site';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return BIOMARKER_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = GUIDE_BY_SLUG[slug];
  if (!guide) return { title: 'Biomarker Not Found' };

  const base = getSiteUrl();
  return {
    title: guide.titleEn,
    description: guide.metaDescriptionEn,
    alternates: { canonical: `${base}/biomarkers/${guide.slug}` },
    openGraph: {
      title: guide.titleEn,
      description: guide.metaDescriptionEn,
      url: `${base}/biomarkers/${guide.slug}`,
      images: [{ url: '/api/og', width: 1200, height: 630 }],
    },
  };
}

export default async function BiomarkerGuidePage({ params }: PageProps) {
  const { slug } = await params;
  const guide = GUIDE_BY_SLUG[slug];
  if (!guide) notFound();

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };

  const medicalSchema = {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    name: guide.titleEn,
    description: guide.metaDescriptionEn,
    citation: guide.citations,
  };

  return (
    <div className="min-h-screen bg-alabaster text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(medicalSchema) }}
      />

      <HeaderNav locale="en" activePath="/biomarkers" />

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8">
        <Link
          href="/biomarkers"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          All Biomarkers / 返回指标库
        </Link>

        <header className="space-y-3">
          <span className="inline-block rounded-full bg-emerald-clin/10 px-3 py-1 font-mono text-[11.5px] font-semibold text-emerald-clin">
            {guide.shortLabel}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-ink leading-tight">
            {guide.titleEn}
          </h1>
          <p className="text-[18px] text-ink-muted font-medium">{guide.titleZh}</p>
        </header>

        {/* Comparison Table */}
        <section className="rounded-3xl border border-line bg-surface p-6 space-y-4">
          <h2 className="font-serif text-xl font-medium text-ink">
            Hospital Reference vs Longevity Optimal
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-line bg-alabaster/60 p-4">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-ink-muted">
                Standard Hospital / 医院常规
              </p>
              <p className="mt-1.5 text-[15px] font-semibold text-ink">{guide.hospitalNormalEn}</p>
              <p className="mt-1 text-[12.5px] text-ink-muted">{guide.hospitalNormalZh}</p>
            </div>
            <div className="rounded-2xl border border-emerald-clin/35 bg-emerald-clin/8 p-4">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-emerald-clin">
                Longevity Optimal / 长寿最优
              </p>
              <p className="mt-1.5 text-[15px] font-semibold text-ink">{guide.longevityOptimalEn}</p>
              <p className="mt-1 text-[12.5px] text-ink-muted">{guide.longevityOptimalZh}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-ink text-alabaster p-4 font-mono text-[12.5px] overflow-x-auto">
            {guide.formulaDisplay}
          </div>
        </section>

        {/* Why It Matters */}
        <section className="rounded-3xl border border-line bg-surface p-6 space-y-3">
          <h2 className="font-serif text-2xl font-medium text-ink">Why It Matters / 为什么值得关注</h2>
          <p className="text-[15px] leading-relaxed text-ink">{guide.whyItMattersEn}</p>
          <p className="text-[14px] leading-relaxed text-ink-muted">{guide.whyItMattersZh}</p>
        </section>

        {/* Interventions */}
        <section className="rounded-3xl border border-line bg-surface p-6 space-y-4">
          <h2 className="font-serif text-2xl font-medium text-ink">
            Evidence-Based Interventions / 循证改善路径
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {guide.interventionsEn.map((item, i) => (
              <div key={i} className="rounded-2xl border border-line bg-alabaster/50 p-4 flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-clin shrink-0 mt-1" />
                <div className="text-[13px] leading-relaxed">
                  <p className="text-ink font-medium">{item}</p>
                  <p className="text-ink-muted mt-1">{guide.interventionsZh[i]}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="rounded-3xl border border-line bg-surface p-6 space-y-4">
          <h2 className="font-serif text-2xl font-medium text-ink">Clinical FAQs</h2>
          <div className="divide-y divide-line">
            {guide.faqs.map((faq, i) => (
              <div key={i} className="py-3.5 first:pt-0 last:pb-0">
                <h3 className="text-[14.5px] font-semibold text-ink">{faq.q}</h3>
                <p className="text-[13.5px] leading-relaxed text-ink-muted mt-1">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Citations */}
        <section className="rounded-2xl border border-line bg-alabaster/70 p-5 text-[12.5px] text-ink-muted space-y-1.5">
          <p className="font-mono font-semibold text-ink inline-flex items-center gap-1.5 mb-1">
            <FileText className="h-3.5 w-3.5" /> Primary Peer-Reviewed Citations
          </p>
          {guide.citations.map((c, i) => (
            <p key={i}>{c}</p>
          ))}
        </section>

        {/* CTA */}
        <div className="rounded-3xl bg-ink text-alabaster p-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-medium">
              Calculate your {guide.shortLabel} & PhenoAge free
            </h2>
            <p className="text-[13.5px] text-alabaster/75 mt-1">
              100% on-device privacy • Instant SI/US bilingual report parser • Zero login required
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-alabaster px-6 py-3 text-[14px] font-semibold text-ink hover:bg-white transition-colors"
          >
            Launch Analyzer
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
