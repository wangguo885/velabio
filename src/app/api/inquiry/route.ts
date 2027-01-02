import { NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'node:crypto';
import { checkRateLimit, isHoneypotTriggered } from '@/lib/server/rateLimit';
import { notifyOwner } from '@/lib/server/notify';

const InquirySchema = z.object({
  email: z.string().email(),
  tier: z.enum([
    'founding_annual',
    'founding_lifetime',
    'clinic_pilot',
    'affiliate_partner',
    'referral_reward',
  ]),
  orgName: z.string().max(120).optional().default(''),
  seats: z.number().int().min(1).max(5000).optional(),
  locale: z.enum(['zh', 'en']).optional().default('zh'),
  notes: z.string().max(500).optional().default(''),
  website: z.string().max(200).optional().default(''),
});

const TIER_LABELS: Record<string, string> = {
  founding_annual: '个人 Pro 年付意向',
  founding_lifetime: '创始终身买断意向',
  clinic_pilot: '诊所 / 企业试点合作',
  affiliate_partner: '创作者 / 私教 30% 分销申请',
  referral_reward: '晒分享卡领 30 天 Pro 审核',
};

export async function POST(req: Request) {
  const rl = checkRateLimit(req, 'inquiry', 10, 60_000);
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

  if (isHoneypotTriggered(body)) {
    return NextResponse.json({ ok: true, referenceId: 'VB-FILTERED', mode: 'recorded' });
  }

  const parsed = InquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const referenceId = `VB-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const data = parsed.data;

  const notifyRes = await notifyOwner({
    type: 'inquiry',
    referenceId,
    title: TIER_LABELS[data.tier] || '新客户意向登记',
    tier: data.tier,
    contact: data.email,
    orgName: data.orgName || undefined,
    notes: data.notes || (data.seats ? `预计席位数: ${data.seats}` : undefined),
    issueCommand:
      data.tier === 'clinic_pilot'
        ? `npm run issue-key -- --email ${data.email} --tier clinic --brand "${data.orgName || 'PartnerClinic'}"`
        : data.tier === 'referral_reward'
        ? `npm run issue-key -- --email ${data.email} --tier pro_annual --days 30`
        : data.tier === 'affiliate_partner'
        ? `npm run issue-key -- --email ${data.email} --tier pro_lifetime`
        : undefined,
  });

  return NextResponse.json({
    ok: true,
    referenceId,
    mode: 'recorded',
    forwarded: notifyRes.wecomSent || notifyRes.emailSent || notifyRes.webhookSent,
    channels: {
      wecom: notifyRes.wecomSent,
      wecomError: notifyRes.wecomSent ? null : notifyRes.wecomErrmsg || 'not_configured',
      email: notifyRes.emailSent,
    },
    message:
      data.locale === 'zh'
        ? `已登记意向单（编号 ${referenceId}），不会产生扣款。我们会第一时间联系您。`
        : `Inquiry recorded (${referenceId}). No payment has been charged.`,
  });
}
