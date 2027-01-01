import type { Metadata } from 'next';
import { PricingClient } from '@/components/PricingClient';

export const metadata: Metadata = {
  title: 'Pricing — Pro ($79/yr), Founding Lifetime & Clinics',
  description:
    'Transparent pricing for VelaBio (岁衡): Free core PhenoAge calculator, $79/yr Pro annual, $149 Founding Lifetime, and $2,400/yr Clinic seats.',
};

export default function PricingPage() {
  return <PricingClient />;
}
