/**
 * Local CLI to mint signed VelaBio Pro / Lifetime / Clinic license keys.
 * Usage:
 *   npm run issue-key -- --email user@example.com --tier pro_annual
 *   npm run issue-key -- --email doctor@clinic.com --tier clinic --brand "康寿诊所"
 *   npm run issue-key -- --email vip@qq.com --tier pro_lifetime
 */
import { signLicenseKey, type LicenseTier } from '../src/lib/server/license';

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return undefined;
  return process.argv[idx + 1];
}

const email = getArg('--email') || 'customer@velabio.app';
const rawTier = (getArg('--tier') || 'pro_annual') as LicenseTier;
const brand = getArg('--brand');

if (!['pro_annual', 'pro_lifetime', 'clinic'].includes(rawTier)) {
  console.error('Invalid --tier. Use pro_annual | pro_lifetime | clinic');
  process.exit(1);
}

const days = rawTier === 'pro_lifetime' ? null : Number(getArg('--days') || 365);
const exp = days === null ? null : Math.floor(Date.now() / 1000) + days * 86400;

if (!process.env.LICENSE_SIGNING_SECRET) {
  console.warn('⚠️  WARNING: LICENSE_SIGNING_SECRET is not set in local env; using dev fallback secret.');
  console.warn('   Make sure LICENSE_SIGNING_SECRET matches your Vercel Environment Variables!');
}

const key = signLicenseKey({ email, tier: rawTier, exp, brand });
console.log('\n✅ 岁衡 · VelaBio 激活码已签发：');
console.log(`   用户/联系: ${email}`);
console.log(`   方案档位 : ${rawTier}`);
if (brand) console.log(`   机构品牌 : ${brand}`);
console.log(`   有效期至 : ${exp ? new Date(exp * 1000).toISOString().slice(0, 10) : '永久 (Lifetime)'}`);
console.log(`\n${key}\n`);
