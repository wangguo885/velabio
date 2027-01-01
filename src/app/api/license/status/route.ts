import { NextResponse } from 'next/server';
import { readLicenseFromRequest } from '@/lib/server/license';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const check = readLicenseFromRequest(req);
  if (!check.valid) {
    return NextResponse.json({ active: false, tier: 'free' });
  }

  return NextResponse.json({
    active: true,
    tier: check.payload.tier,
    email: check.payload.email,
    brand: check.payload.brand,
    expiresAt: check.payload.exp ? new Date(check.payload.exp * 1000).toISOString() : null,
  });
}
