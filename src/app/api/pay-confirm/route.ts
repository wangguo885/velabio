import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit, isHoneypotTriggered } from '@/lib/server/rateLimit';
import { notifyOwner } from '@/lib/server/notify';

const PayConfirmSchema = z.object({
  plan: z.enum(['annual', 'lifetime', 'clinic']),
  contact: z.string().min(4).max(120),
  payMethod: z.enum(['wechat', 'alipay', 'other']),
  orderTail: z.string().min(2).max(40),
  amountCny: z.number().min(1).max(200000),
  orgName: z.string().max(120).optional().default(''),
  website: z.string().max(200).optional().default(''),
});

const TIER_MAP: Record<string, { label: string; cliTier: string }> = {
  annual: { label: 'Pro 年付 (¥128/年)', cliTier: 'pro_annual' },
  lifetime: { label: '创始终身买断 (¥299)', cliTier: 'pro_lifetime' },
  clinic: { label: '诊所/机构版 (¥9,800/年)', cliTier: 'clinic' },
};

export async function POST(req: Request) {
  const rl = checkRateLimit(req, 'pay_confirm', 10, 600_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: '提交过于频繁，请 10 分钟后再试' },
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
    return NextResponse.json({ ok: true, referenceId: 'VB-PAY-FILTERED', mode: 'pending_verification' });
  }

  const parsed = PayConfirmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: '请完整填写联系方式和支付单号后 4–6 位', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const referenceId = `VB-PAY-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const info = TIER_MAP[d.plan];
  const safeEmail = d.contact.includes('@') ? d.contact : `${d.contact}@wechat.local`;
  const brandArg = d.plan === 'clinic' && d.orgName ? ` --brand "${d.orgName.replace(/"/g, '')}"` : '';

  const notifyRes = await notifyOwner({
    type: 'pay_confirm',
    referenceId,
    title: '国内付款待核销（请核对到账后发激活码）',
    tier: info.label,
    contact: d.contact,
    orgName: d.orgName || undefined,
    amountLabel: `¥${d.amountCny} CNY`,
    payMethod: d.payMethod === 'wechat' ? '微信支付' : d.payMethod === 'alipay' ? '支付宝' : '其他平台',
    orderTail: d.orderTail,
    issueCommand: `npm run issue-key -- --email ${safeEmail} --tier ${info.cliTier}${brandArg}`,
  });

  return NextResponse.json({
    ok: true,
    referenceId,
    mode: 'pending_verification',
    channels: {
      wecom: notifyRes.wecomSent,
      email: notifyRes.emailSent,
    },
    message: `已收到您的核销登记（单号 ${referenceId}）。请保留支付截图，核对到账后我们将尽快把 Pro 激活码发至您的联系方式。`,
  });
}
