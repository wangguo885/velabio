import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3099';

async function run() {
  console.log(`[verify-funnel] Checking ${BASE}`);

  // 1. /api/health v1.1 contract
  const hRes = await fetch(`${BASE}/api/health`);
  assert.equal(hRes.status, 200);
  const h = await hRes.json();
  assert.equal(h.status, 'ok');
  assert.equal(h.version, '2.2.0');
  assert.equal(h.notifyEmail, '13637632824@163.com');
  assert.equal(typeof h.wecomConfigured, 'boolean');
  assert.equal(typeof h.emailConfigured, 'boolean');
  assert.equal(typeof h.stripeConfigured, 'boolean');

  // 2. /api/checkout USD & CNY
  const cUsd = await fetch(`${BASE}/api/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan: 'annual', currency: 'USD', locale: 'en' }),
  });
  assert.equal(cUsd.status, 200);
  const cUsdJson = await cUsd.json();
  if (!h.stripeConfigured) assert.equal(cUsdJson.mode, 'founding_beta');

  const cCny = await fetch(`${BASE}/api/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan: 'annual', currency: 'CNY', locale: 'zh' }),
  });
  assert.equal(cCny.status, 200);
  const cCnyJson = await cCny.json();
  assert.ok(['stripe', 'china_redirect', 'china_qr_manual'].includes(cCnyJson.mode));

  // 3. /api/checkout invalid payload -> 400
  const cBad = await fetch(`${BASE}/api/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan: 'free_hack' }),
  });
  assert.equal(cBad.status, 400);

  // 4. /api/pay-confirm valid + honeypot + invalid
  const pcOk = await fetch(`${BASE}/api/pay-confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      plan: 'annual',
      contact: 'qa-smoke@example.com',
      payMethod: 'wechat',
      orderTail: '9988',
      amountCny: 128,
    }),
  });
  assert.equal(pcOk.status, 200);
  const pcJson = await pcOk.json();
  assert.match(pcJson.referenceId, /^VB-PAY-[A-F0-9]{6}$/);

  const pcBad = await fetch(`${BASE}/api/pay-confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan: 'annual', contact: '', orderTail: '' }),
  });
  assert.equal(pcBad.status, 400);

  const pcBot = await fetch(`${BASE}/api/pay-confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      plan: 'annual',
      contact: 'bot@spam.test',
      payMethod: 'wechat',
      orderTail: '0000',
      amountCny: 128,
      website: 'https://spam.bot',
    }),
  });
  assert.equal(pcBot.status, 200);
  assert.equal((await pcBot.json()).referenceId, 'VB-PAY-FILTERED');

  // 5. /api/license/status & invalid activation rejected
  const lsRes = await fetch(`${BASE}/api/license/status`);
  assert.equal(lsRes.status, 200);
  assert.equal((await lsRes.json()).active, false);

  const laBad = await fetch(`${BASE}/api/license/activate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ licenseKey: 'VB1.fake.invalidkey123456' }),
  });
  assert.equal(laBad.status, 400);

  // 6. /api/inquiry valid + invalid
  const iOk = await fetch(`${BASE}/api/inquiry`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'qa-smoke@example.com',
      tier: 'clinic_pilot',
      orgName: 'QA Synthetic Clinic',
      locale: 'zh',
    }),
  });
  assert.equal(iOk.status, 200);
  assert.match((await iOk.json()).referenceId, /^VB-[A-F0-9]{8}$/);

  const iBad = await fetch(`${BASE}/api/inquiry`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email', tier: 'clinic_pilot' }),
  });
  assert.equal(iBad.status, 400);

  // 7. Pricing page renders honest tiers without fake social proof
  const pRes = await fetch(`${BASE}/pricing`);
  assert.equal(pRes.status, 200);
  const pHtml = await pRes.text();
  assert.ok(!/50,000\+\s*users|100,000\+\s*happy/i.test(pHtml), 'Forbidden fake social proof detected');

  console.log('[verify-funnel] PASS — health v2.2.0, USD/CNY checkout, pay-confirm, honeypot, license, inquiry & honesty OK.');
}

run().catch((err) => {
  console.error('[verify-funnel] FAIL:', err);
  process.exit(1);
});
