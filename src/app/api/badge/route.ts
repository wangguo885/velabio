import { NextResponse } from 'next/server';

export const dynamic = 'force-static';

export async function GET() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="236" height="24" role="img" aria-label="VelaBio: Levine PhenoAge Free">
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="r"><rect width="236" height="24" rx="5" fill="#fff"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="102" height="24" fill="#0E1211"/>
    <rect x="102" width="134" height="24" fill="#0E7A5F"/>
    <rect width="236" height="24" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
    <text x="51" y="16" font-weight="600">岁衡 · VelaBio</text>
    <text x="169" y="16" font-weight="600">PhenoAge 2018 · Free</text>
  </g>
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
