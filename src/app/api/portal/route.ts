import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSiteUrl } from '@/lib/site';

const PortalSchema = z.object({
  customerId: z.string().min(4).startsWith('cus_'),
});

export async function POST(req: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json(
      { error: 'Stripe 尚未配置；如需退订或售后请联系 13637632824@163.com' },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = PortalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Valid Stripe customerId (cus_...) required' }, { status: 400 });
  }

  const base = getSiteUrl();
  const form = new URLSearchParams();
  form.set('customer', parsed.data.customerId);
  form.set('return_url', `${base}/pricing`);

  const stripeRes = await fetch('https://api.stripe.com/v1/billing_portal/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: form.toString(),
  });
  const data = await stripeRes.json();
  if (!stripeRes.ok || !data.url) {
    return NextResponse.json({ error: data?.error?.message || 'Portal session failed' }, { status: 502 });
  }

  return NextResponse.json({ url: data.url });
}
