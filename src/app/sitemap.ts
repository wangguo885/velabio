import type { MetadataRoute } from 'next';
import { BIOMARKER_GUIDES } from '@/lib/clinical/biomarkers';
import { getSiteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${base}/biomarkers`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
  ];

  const guideRoutes: MetadataRoute.Sitemap = BIOMARKER_GUIDES.map((g) => ({
    url: `${base}/biomarkers/${g.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...guideRoutes];
}
