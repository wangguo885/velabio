import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSiteUrl } from '@/lib/site';

const CheckoutSchema = z.object({
  plan: z.enum(['annual', 'lifetime']),
  locale: z.enum(['zh', 'en']).optional().default('en'),
  email: z.string().email().optional().or(z.literal('')),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = CheckoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { plan, locale, email } = parsed.data;
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const priceId =
    plan === 'annual'
      ? process.env.STRIPE_PRICE_ID_ANNUAL
      : process.env.STRIPE_PRICE_ID_LIFETIME;

  if (secretKey && priceId) {
    const base = getSiteUrl();
    const form = new URLSearchParams();
    form.set('mode', plan === 'annual' ? 'subscription' : 'payment');
    form.set('line_items[0][price]', priceId);
    form.set('line_items[0][quantity]', '1');
    form.set('success_url', `${base}/pricing?checkout=success&plan=${plan}`);
    form.set('cancel_url', `${base}/pricing?checkout=cancelled`);
    form.set('allow_promotion_codes', 'true');
    if (plan === 'annual') {
      form.set('subscription_data[trial_period_days]', '7');
    }
    if (email) {
      form.set('customer_email', email);
    }

    try {
      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      });

      const stripeData = await stripeRes.json();
      if (!stripeRes.ok || !stripeData.url) {
        return NextResponse.json(
          { error: 'Stripe session creation failed', message: stripeData?.error?.message ?? 'Unknown error' },
          { status: 502 }
        );
      }

      return NextResponse.json({
        mode: 'stripe',
        stripeConfigured: true,
        plan,
        url: stripeData.url,
      });
    } catch {
      return NextResponse.json(
        { error: 'Unable to reach Stripe checkout API' },
        { status: 502 }
      );
    }
  }

  // Honest fallback per P6: NEVER claim a payment succeeded when Stripe is not configured
  return NextResponse.json({
    mode: 'founding_beta',
    stripeConfigured: false,
    plan,
    priceUsd: plan === 'annual' ? 79 : 149,
    message:
      locale === 'zh'
        ? 'Stripe 实时收款尚未接入环境变量，当前已开放「创始内测预览模式」，不会产生任何真实扣款。您可登记邮箱锁定创始价格。'
        : 'Live Stripe billing keys are not yet attached in this environment. Founding Beta Preview is available with zero charge; leave your email to lock founding pricing.',
  });
}
