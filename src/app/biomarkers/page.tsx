import type { Metadata } from 'next';
import { BiomarkersLibraryClient } from '@/components/BiomarkersLibraryClient';
import { BIOMARKER_GUIDES } from '@/lib/clinical/guides';
import type { BiomarkerGuideSummary } from '@/lib/clinical/types';

export const metadata: Metadata = {
  title: 'Biomarker Formula Library — 顶刊长寿指标公式库',
  description:
    'Peer-reviewed formulas, hospital vs longevity optimal ranges, and clinical citations for PhenoAge, hs-CRP, RDW, TyG, ApoB, CKD-EPI 2021 eGFR, Remnant-C, FIB-4, NLR, and HbA1c.',
};

export default function BiomarkersLibraryPage() {
  const guides: BiomarkerGuideSummary[] = BIOMARKER_GUIDES.map((g) => ({
    slug: g.slug,
    shortLabel: g.shortLabel,
    titleEn: g.titleEn,
    titleZh: g.titleZh,
    metaDescriptionEn: g.metaDescriptionEn,
    whyItMattersZh: g.whyItMattersZh,
    hospitalNormalEn: g.hospitalNormalEn,
    hospitalNormalZh: g.hospitalNormalZh,
    longevityOptimalEn: g.longevityOptimalEn,
    longevityOptimalZh: g.longevityOptimalZh,
  }));
  return <BiomarkersLibraryClient guides={guides} />;
}
