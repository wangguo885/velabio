import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSiteUrl } from '@/lib/site';
import { checkRateLimit } from '@/lib/server/rateLimit';

const CheckoutSchema = z.object({
  plan: z.enum(['annual', 'lifetime']),
  currency: z.enum(['CNY', 'USD']).optional().default('CNY'),
  locale: z.enum(['zh', 'en']).optional().default('zh'),
  email: z.string().email().optional().or(z.literal('')),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(req, 'checkout', 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: '请求过于频繁，请稍后再试 / Too many requests' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }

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

  const { plan, currency, locale, email } = parsed.data;
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const stripePriceId =
    currency === 'CNY'
      ? plan === 'annual'
        ? process.env.STRIPE_PRICE_ID_CN_ANNUAL || process.env.STRIPE_PRICE_ID_ANNUAL
        : process.env.STRIPE_PRICE_ID_CN_LIFETIME || process.env.STRIPE_PRICE_ID_LIFETIME
      : plan === 'annual'
      ? process.env.STRIPE_PRICE_ID_ANNUAL
      : process.env.STRIPE_PRICE_ID_LIFETIME;

  // Rail 1: Live Stripe Checkout (Cards + Alipay/WeChat Pay when enabled in Stripe Dashboard)
  if (secretKey && stripePriceId) {
    const base = getSiteUrl();
    const form = new URLSearchParams();
    form.set('mode', plan === 'annual' ? 'subscription' : 'payment');
    form.set('line_items[0][price]', stripePriceId);
    form.set('line_items[0][quantity]', '1');
    form.set('success_url', `${base}/pricing?checkout=success&session_id={CHECKOUT_SESSION_ID}&plan=${plan}`);
    form.set('cancel_url', `${base}/pricing?checkout=cancelled`);
    form.set('allow_promotion_codes', 'true');
    form.set('metadata[plan]', plan);
    form.set('metadata[currency]', currency);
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
        currency,
        url: stripeData.url,
      });
    } catch {
      return NextResponse.json(
        { error: 'Unable to reach Stripe checkout API' },
        { status: 502 }
      );
    }
  }

  // Rail 2: China external hosted payment link (爱发电 / 面包多 / 小报童)
  const cnPayUrl =
    plan === 'annual'
      ? process.env.NEXT_PUBLIC_CN_PAY_ANNUAL_URL
      : process.env.NEXT_PUBLIC_CN_PAY_LIFETIME_URL;

  if (currency === 'CNY' && cnPayUrl && cnPayUrl.startsWith('https://')) {
    return NextResponse.json({
      mode: 'china_redirect',
      stripeConfigured: false,
      plan,
      currency: 'CNY',
      url: cnPayUrl,
    });
  }

  // Rail 3: Direct WeChat/Alipay QR + Instant Order Verification (notifies 163 email + 企业微信)
  const qrAvailable = Boolean(
    process.env.NEXT_PUBLIC_WECHAT_QR_URL || process.env.NEXT_PUBLIC_ALIPAY_QR_URL
  );

  return NextResponse.json({
    mode: currency === 'CNY' ? 'china_qr_manual' : 'founding_beta',
    stripeConfigured: false,
    qrAvailable,
    plan,
    currency,
    priceCny: plan === 'annual' ? 128 : 299,
    priceUsd: plan === 'annual' ? 79 : 149,
    wechatQrUrl: process.env.NEXT_PUBLIC_WECHAT_QR_URL || '',
    alipayQrUrl: process.env.NEXT_PUBLIC_ALIPAY_QR_URL || '',
    message:
      locale === 'zh'
        ? '当前支持微信/支付宝扫码开通或登记锁定创始早鸟价，提交订单尾号后我们会立即通过企业微信与邮件为您核销发码。'
        : 'Live Stripe billing keys are not yet attached in this environment. Founding Beta Preview is available with zero charge; leave your email to lock founding pricing.',
  });
}
