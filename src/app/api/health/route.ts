import { NextResponse } from 'next/server';
import { getNotificationConfigStatus } from '@/lib/server/notify';
import { isLicenseSecretConfigured } from '@/lib/server/license';

export const dynamic = 'force-dynamic';

export async function GET() {
  const stripeConfigured = Boolean(
    process.env.STRIPE_SECRET_KEY &&
      (process.env.STRIPE_PRICE_ID_ANNUAL ||
        process.env.STRIPE_PRICE_ID_LIFETIME ||
        process.env.STRIPE_PRICE_ID_CN_ANNUAL ||
        process.env.STRIPE_PRICE_ID_CN_LIFETIME)
  );
  const chinaPayLinksConfigured = Boolean(
    process.env.NEXT_PUBLIC_CN_PAY_ANNUAL_URL || process.env.NEXT_PUBLIC_CN_PAY_LIFETIME_URL
  );
  const chinaQrConfigured = Boolean(
    process.env.NEXT_PUBLIC_WECHAT_QR_URL || process.env.NEXT_PUBLIC_ALIPAY_QR_URL
  );
  const notify = getNotificationConfigStatus();

  return NextResponse.json({
    status: 'ok',
    app: 'velabio',
    version: '2.2.1',
    stripeConfigured,
    chinaPayLinksConfigured,
    chinaQrConfigured,
    wecomConfigured: notify.wecomConfigured,
    emailConfigured: notify.emailConfigured,
    emailTransport: notify.emailTransport,
    notifyEmail: notify.targetEmail,
    licenseSecretConfigured: isLicenseSecretConfigured(),
    timestamp: new Date().toISOString(),
  });
}
