import { NextResponse } from 'next/server';
import { z } from 'zod';
import { setLicenseCookie, verifyLicenseKey } from '@/lib/server/license';
import { checkRateLimit } from '@/lib/server/rateLimit';

const ActivateSchema = z.object({
  licenseKey: z.string().min(10).max(500),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(req, 'license_activate', 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many attempts' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = ActivateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: '激活码格式不正确 / Invalid key format' }, { status: 400 });
  }

  const check = verifyLicenseKey(parsed.data.licenseKey);
  if (!check.valid) {
    const reasonMap: Record<string, string> = {
      format: '激活码格式无效（应以 VB1. 开头）',
      signature: '激活码校验失败，请确认未漏复制字符',
      expired: '该激活码已过期，请续费后重新获取',
      corrupt: '激活码数据损坏',
    };
    return NextResponse.json(
      { ok: false, error: reasonMap[check.reason] || '无效激活码 / Invalid license key' },
      { status: 400 }
    );
  }

  const res = NextResponse.json({
    ok: true,
    active: true,
    tier: check.payload.tier,
    email: check.payload.email,
    brand: check.payload.brand,
    expiresAt: check.payload.exp ? new Date(check.payload.exp * 1000).toISOString() : null,
  });
  setLicenseCookie(res, parsed.data.licenseKey.trim());
  return res;
}
