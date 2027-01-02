import type { Metadata } from 'next';
import { PressPartnerClient } from '@/components/PressPartnerClient';

export const metadata: Metadata = {
  title: 'Creator Affiliate (30%) & Press Kit — 分销合作与晒单送 Pro',
  description:
    'Join the VelaBio (岁衡) 30% revenue share creator affiliate program, grab embeddable badges, or share your scorecard for 30 days of free Pro.',
};

export default function PressPage() {
  return <PressPartnerClient />;
}
