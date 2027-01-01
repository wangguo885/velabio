import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Newsreader } from 'next/font/google';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';
import { LocaleProvider } from '@/components/LocaleProvider';
import { getSiteUrl } from '@/lib/site';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-newsreader',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: '岁衡 · VelaBio — Clinical Biological Age & Blood Biomarker OS',
    template: '%s | VelaBio',
  },
  description:
    'Turn routine hospital blood tests into your peer-reviewed Levine PhenoAge, CKD-EPI 2021 eGFR, TyG, ApoB & 90-day longevity protocol. 100% on-device privacy, bilingual SI/US parser.',
  keywords: [
    'PhenoAge calculator',
    'biological age blood test',
    'Levine PhenoAge 2018',
    'CKD-EPI 2021 eGFR',
    'TyG index calculator',
    'ApoB discordance',
    '生物年龄计算器',
    '体检报告解读',
    '长寿生物标志物',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'zh_CN',
    url: siteUrl,
    siteName: '岁衡 · VelaBio',
    title: 'Your hospital labs said "Normal". Aging science tells the real story.',
    description:
      'Free peer-reviewed PhenoAge, TyG, Remnant-C, FIB-4 & ApoB longevity engine. Zero server uploads. Instant EN/中文 SI/US parser.',
    images: [{ url: '/api/og', width: 1200, height: 630, alt: 'VelaBio Biological Age OS' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '岁衡 · VelaBio — Peer-Reviewed Biological Age OS',
    description:
      'Levine PhenoAge 2018, CKD-EPI 2021, TyG, ApoB & 90-day evidence protocol. 100% on-device privacy.',
    images: ['/api/og'],
  },
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  alternates: {
    canonical: siteUrl,
  },
};

export const viewport: Viewport = {
  themeColor: '#141615',
  width: 'device-width',
  initialScale: 1,
};

const softwareSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'VelaBio (岁衡)',
  applicationCategory: 'HealthApplication',
  operatingSystem: 'Web, PWA',
  url: siteUrl,
  offers: [
    { '@type': 'Offer', price: '0', priceCurrency: 'USD', name: 'Core Calculator' },
    { '@type': 'Offer', price: '79', priceCurrency: 'USD', name: 'VelaBio Pro Annual' },
  ],
  description:
    'Peer-reviewed blood biomarker and biological age calculator running 100% client-side with zero raw lab upload.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="zh-CN"
      className={`${inter.variable} ${newsreader.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen font-sans antialiased bg-alabaster text-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
        />
        <LocaleProvider>{children}</LocaleProvider>
        <Analytics />
      </body>
    </html>
  );
}
