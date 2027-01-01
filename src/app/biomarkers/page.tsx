import type { Metadata } from 'next';
import { BiomarkersLibraryClient } from '@/components/BiomarkersLibraryClient';

export const metadata: Metadata = {
  title: 'Biomarker Formula Library — 顶刊长寿指标公式库',
  description:
    'Peer-reviewed formulas, hospital vs longevity optimal ranges, and clinical citations for PhenoAge, hs-CRP, RDW, TyG, ApoB, CKD-EPI 2021 eGFR, Remnant-C, FIB-4, NLR, and HbA1c.',
};

export default function BiomarkersLibraryPage() {
  return <BiomarkersLibraryClient />;
}
