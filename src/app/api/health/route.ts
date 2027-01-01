import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const stripeConfigured = Boolean(
    process.env.STRIPE_SECRET_KEY &&
      (process.env.STRIPE_PRICE_ID_ANNUAL || process.env.STRIPE_PRICE_ID_LIFETIME)
  );

  return NextResponse.json({
    status: 'ok',
    app: 'velabio',
    version: '1.0.0',
    stripeConfigured,
    timestamp: new Date().toISOString(),
  });
}
