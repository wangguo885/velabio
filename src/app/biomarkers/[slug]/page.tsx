import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BiomarkerDetailClient } from '@/components/BiomarkerDetailClient';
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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(medicalSchema) }}
      />
      <BiomarkerDetailClient guide={guide} />
    </>
  );
}
