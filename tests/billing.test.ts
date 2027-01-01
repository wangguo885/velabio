import test from 'node:test';
import assert from 'node:assert/strict';
import { signLicenseKey, verifyLicenseKey } from '../src/lib/server/license';
import { isHoneypotTriggered } from '../src/lib/server/rateLimit';

test('License key HMAC sign/verify lifecycle (valid, tamper, expired, clinic brand)', () => {
  const secret = 'unit-test-super-secret-key-2027';
  const futureExp = Math.floor(Date.now() / 1000) + 86400 * 30;
  const key = signLicenseKey(
    { email: 'doctor@clinic.cn', tier: 'clinic', exp: futureExp, brand: '康寿中心' },
    secret
  );

  const ok = verifyLicenseKey(key, secret);
  assert.equal(ok.valid, true);
  if (ok.valid) {
    assert.equal(ok.payload.tier, 'clinic');
    assert.equal(ok.payload.brand, '康寿中心');
    assert.equal(ok.payload.email, 'doctor@clinic.cn');
  }

  // Tamper payload character -> signature mismatch
  const parts = key.split('.');
  const tampered = `${parts[0]}.${parts[1].slice(0, -1)}${parts[1].endsWith('A') ? 'B' : 'A'}.${parts[2]}`;
  const badSig = verifyLicenseKey(tampered, secret);
  assert.equal(badSig.valid, false);

  // Wrong secret -> signature mismatch
  const wrongSecret = verifyLicenseKey(key, 'different-secret-xyz');
  assert.equal(wrongSecret.valid, false);

  // Expired token rejected
  const expiredKey = signLicenseKey(
    { email: 'old@user.com', tier: 'pro_annual', exp: Math.floor(Date.now() / 1000) - 60 },
    secret
  );
  const expired = verifyLicenseKey(expiredKey, secret);
  assert.equal(expired.valid, false);
  if (!expired.valid) assert.equal(expired.reason, 'expired');

  // Lifetime token (exp = null) stays valid
  const lifeKey = signLicenseKey(
    { email: 'vip@user.com', tier: 'pro_lifetime', exp: null },
    secret
  );
  assert.equal(verifyLicenseKey(lifeKey, secret).valid, true);
});

test('Honeypot detects bot submission cleanly', () => {
  assert.equal(isHoneypotTriggered({ email: 'a@b.com', website: '' }), false);
  assert.equal(isHoneypotTriggered({ email: 'a@b.com', website: 'http://spam.bot' }), true);
  assert.equal(isHoneypotTriggered(null), false);
});
