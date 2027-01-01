import { NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'node:crypto';

const InquirySchema = z.object({
  email: z.string().email(),
  tier: z.enum(['founding_annual', 'founding_lifetime', 'clinic_pilot']),
  orgName: z.string().max(120).optional().default(''),
  seats: z.number().int().min(1).max(5000).optional(),
  locale: z.enum(['zh', 'en']).optional().default('en'),
  notes: z.string().max(500).optional().default(''),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = InquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const referenceId = `VB-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const payload = {
    referenceId,
    receivedAt: new Date().toISOString(),
    ...parsed.data,
  };

  let forwarded = false;
  const webhookUrl = process.env.LEAD_WEBHOOK_URL;
  if (webhookUrl && webhookUrl.startsWith('https://')) {
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `[VelaBio Inquiry] ${referenceId} | ${payload.tier} | ${payload.email} | ${payload.orgName}`,
          ...payload,
        }),
      });
      forwarded = res.ok;
    } catch {
      forwarded = false;
    }
  }

  // Non-PHI business inquiry log only (P2 compliant — zero blood biomarker fields)
  console.log('[velabio:inquiry]', JSON.stringify({ referenceId, tier: payload.tier, seats: payload.seats, forwarded }));

  return NextResponse.json({
    ok: true,
    referenceId,
    mode: 'recorded',
    forwarded,
    message:
      payload.locale === 'zh'
        ? `已登记非扣款意向单（编号 ${referenceId}），不会计入实收金额。`
        : `Inquiry recorded (${referenceId}). No payment has been charged.`,
  });
}
