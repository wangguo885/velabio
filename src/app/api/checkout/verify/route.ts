import { NextResponse } from 'next/server';
import { setLicenseCookie, signLicenseKey, type LicenseTier } from '@/lib/server/license';
import { notifyOwner } from '@/lib/server/notify';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get('session_id') || '';

  if (!sessionId || !sessionId.startsWith('cs_')) {
    return NextResponse.json({ ok: false, error: 'Invalid session_id' }, { status: 400 });
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json({ ok: false, error: 'Stripe is not configured' }, { status: 503 });
  }

  try {
    const stripeRes = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
      {
        headers: { Authorization: `Bearer ${secretKey}` },
      }
    );
    const session = await stripeRes.json();
    if (!stripeRes.ok) {
      return NextResponse.json(
        { ok: false, error: session?.error?.message || 'Verification failed' },
        { status: 400 }
      );
    }

    const paid =
      session.payment_status === 'paid' ||
      session.payment_status === 'no_payment_required'; // allows 7-day subscription trials
    if (!paid) {
      return NextResponse.json({ ok: false, error: 'Payment not completed yet' }, { status: 402 });
    }

    const plan = session.metadata?.plan === 'lifetime' ? 'lifetime' : 'annual';
    const tier: LicenseTier = plan === 'lifetime' ? 'pro_lifetime' : 'pro_annual';
    const email = session.customer_details?.email || session.customer_email || 'stripe-customer@velabio.app';
    const exp = tier === 'pro_lifetime' ? null : Math.floor(Date.now() / 1000) + 370 * 86400;

    const licenseKey = signLicenseKey({
      tid: session.id.slice(-12).toUpperCase(),
      tier,
      email,
      exp,
    });

    await notifyOwner({
      type: 'stripe_paid',
      referenceId: session.id,
      title: `Stripe 付款已确认 (${plan === 'lifetime' ? '终身买断' : 'Pro 年付'})`,
      tier,
      contact: email,
      amountLabel: session.amount_total
        ? `${(session.amount_total / 100).toFixed(2)} ${String(session.currency || 'usd').toUpperCase()}`
        : 'Trial / Paid',
      payMethod: 'Stripe',
    });

    const res = NextResponse.json({
      ok: true,
      tier,
      email,
      licenseKey,
      customerId: typeof session.customer === 'string' ? session.customer : undefined,
      expiresAt: exp ? new Date(exp * 1000).toISOString() : null,
    });
    setLicenseCookie(res, licenseKey);
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: 'Unable to verify Stripe session' }, { status: 502 });
  }
}
