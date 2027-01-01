import crypto from 'node:crypto';
import type { NextResponse } from 'next/server';

export type LicenseTier = 'pro_annual' | 'pro_lifetime' | 'clinic';

export interface LicensePayload {
  tid: string;
  tier: LicenseTier;
  email: string;
  iat: number; // unix seconds
  exp: number | null; // unix seconds or null for lifetime
  brand?: string;
}

export const LICENSE_COOKIE_NAME = 'velabio_pro';

function getSigningSecret(): string {
  return process.env.LICENSE_SIGNING_SECRET || 'velabio-dev-secret-change-in-production';
}

export function isLicenseSecretConfigured(): boolean {
  return Boolean(process.env.LICENSE_SIGNING_SECRET && process.env.LICENSE_SIGNING_SECRET.length >= 16);
}

function hmacSign(data: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('base64url')
    .slice(0, 22);
}

export function signLicenseKey(
  input: Omit<LicensePayload, 'iat' | 'tid'> & { tid?: string; iat?: number },
  secretOverride?: string
): string {
  const secret = secretOverride || getSigningSecret();
  const payload: LicensePayload = {
    tid: input.tid || `VB-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    tier: input.tier,
    email: input.email.trim().toLowerCase(),
    iat: input.iat ?? Math.floor(Date.now() / 1000),
    exp: input.exp,
    ...(input.brand ? { brand: input.brand.trim().slice(0, 60) } : {}),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = hmacSign(encoded, secret);
  return `VB1.${encoded}.${sig}`;
}

export function verifyLicenseKey(
  rawKey: string | undefined | null,
  secretOverride?: string
): { valid: true; payload: LicensePayload } | { valid: false; reason: string } {
  if (!rawKey || typeof rawKey !== 'string') {
    return { valid: false, reason: 'missing' };
  }
  const key = rawKey.trim();
  const parts = key.split('.');
  if (parts.length !== 3 || parts[0] !== 'VB1') {
    return { valid: false, reason: 'format' };
  }

  const secret = secretOverride || getSigningSecret();
  const expected = hmacSign(parts[1], secret);
  const actualBuf = Buffer.from(parts[2], 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');

  if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
    return { valid: false, reason: 'signature' };
  }

  try {
    const decoded = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as LicensePayload;
    if (!['pro_annual', 'pro_lifetime', 'clinic'].includes(decoded.tier)) {
      return { valid: false, reason: 'tier' };
    }
    const now = Math.floor(Date.now() / 1000);
    if (decoded.exp !== null && decoded.exp < now) {
      return { valid: false, reason: 'expired' };
    }
    return { valid: true, payload: decoded };
  } catch {
    return { valid: false, reason: 'corrupt' };
  }
}

export function setLicenseCookie(res: NextResponse, licenseKey: string) {
  res.cookies.set(LICENSE_COOKIE_NAME, licenseKey, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 365, // 1 year
  });
}

export function clearLicenseCookie(res: NextResponse) {
  res.cookies.set(LICENSE_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export function parseCookieValue(req: Request, name: string): string | null {
  const cookieHeader = req.headers.get('cookie');
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

export function readLicenseFromRequest(req: Request) {
  const token = parseCookieValue(req, LICENSE_COOKIE_NAME);
  return verifyLicenseKey(token);
}
