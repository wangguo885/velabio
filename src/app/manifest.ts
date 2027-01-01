import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '岁衡 · VelaBio — Clinical Biological Age & Longevity OS',
    short_name: 'VelaBio',
    description:
      'Peer-reviewed blood biomarker & biological age calculator (Levine PhenoAge, CKD-EPI 2021, TyG, ApoB). 100% on-device privacy.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F7F5F0',
    theme_color: '#141615',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
