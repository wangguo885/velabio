import { NextResponse } from 'next/server';
import { clearLicenseCookie } from '@/lib/server/license';

export async function POST() {
  const res = NextResponse.json({ ok: true, active: false });
  clearLicenseCookie(res);
  return res;
}
