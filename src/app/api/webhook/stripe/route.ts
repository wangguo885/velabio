import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { notifyOwner } from '@/lib/server/notify';

function verifyStripeSignature(rawBody: string, header: string | null, secret: string): boolean {
  if (!header) return false;
  const parts = Object.fromEntries(
    header.split(',').map((item) => {
      const [k, v] = item.trim().split('=');
      return [k, v];
    })
  );
  if (!parts.t || !parts.v1) return false;

  const signedPayload = `${parts.t}.${rawBody}`;
  const expected = crypto.createHmac('sha256', secret).update(signedPayload, 'utf8').digest('hex');
  const a = Buffer.from(parts.v1, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const rawBody = await req.text();

  if (webhookSecret) {
    const sig = req.headers.get('stripe-signature');
    if (!verifyStripeSignature(rawBody, sig, webhookSecret)) {
      return NextResponse.json({ error: 'Invalid Stripe signature' }, { status: 400 });
    }
  } else {
    return NextResponse.json({ error: 'STRIPE_WEBHOOK_SECRET not configured' }, { status: 503 });
  }

  let event: { id?: string; type?: string; data?: { object?: Record<string, unknown> } };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const obj = event.data?.object || {};
  const email =
    (typeof obj.customer_email === 'string' && obj.customer_email) ||
    ((obj.customer_details as Record<string, unknown> | undefined)?.email as string | undefined) ||
    'unknown';

  if (event.type === 'checkout.session.completed') {
    await notifyOwner({
      type: 'stripe_paid',
      referenceId: event.id || 'evt',
      title: 'Stripe Webhook: 新订单支付完成',
      contact: email,
      payMethod: 'Stripe Webhook',
      amountLabel:
        typeof obj.amount_total === 'number'
          ? `${(obj.amount_total / 100).toFixed(2)} ${String(obj.currency || 'usd').toUpperCase()}`
          : undefined,
    });
  } else if (event.type === 'customer.subscription.deleted' || event.type === 'invoice.payment_failed') {
    await notifyOwner({
      type: 'stripe_event',
      referenceId: event.id || 'evt',
      title: `Stripe Webhook: ${event.type}`,
      contact: email,
      payMethod: 'Stripe Webhook',
    });
  }

  return NextResponse.json({ received: true });
}
