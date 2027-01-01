import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3099';

async function run() {
  console.log(`[verify-funnel] Checking ${BASE}`);

  // 1. /api/health
  const hRes = await fetch(`${BASE}/api/health`);
  assert.equal(hRes.status, 200);
  const h = await hRes.json();
  assert.equal(h.status, 'ok');
  assert.equal(h.app, 'velabio');
  assert.equal(typeof h.stripeConfigured, 'boolean');

  // 2. /api/checkout valid annual
  const cOk = await fetch(`${BASE}/api/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan: 'annual', locale: 'en' }),
  });
  assert.equal(cOk.status, 200);
  const cJson = await cOk.json();
  if (!h.stripeConfigured) {
    assert.equal(cJson.mode, 'founding_beta', 'Must honestly return founding_beta when Stripe unset (P6)');
    assert.equal(cJson.stripeConfigured, false);
  } else {
    assert.equal(cJson.mode, 'stripe');
    assert.ok(cJson.url);
  }

  // 3. /api/checkout invalid payload -> 400
  const cBad = await fetch(`${BASE}/api/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan: 'free_hack' }),
  });
  assert.equal(cBad.status, 400);

  // 4. /api/inquiry valid -> 200 with VB- reference ID
  const iOk = await fetch(`${BASE}/api/inquiry`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'qa-smoke@example.com',
      tier: 'clinic_pilot',
      orgName: 'QA Synthetic Clinic',
      locale: 'en',
    }),
  });
  assert.equal(iOk.status, 200);
  const iJson = await iOk.json();
  assert.equal(iJson.ok, true);
  assert.match(iJson.referenceId, /^VB-[A-F0-9]{8}$/);
  assert.equal(iJson.mode, 'recorded');

  // 5. /api/inquiry invalid email -> 400
  const iBad = await fetch(`${BASE}/api/inquiry`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email', tier: 'clinic_pilot' }),
  });
  assert.equal(iBad.status, 400);

  // 6. Pricing page honesty guardrails
  const pRes = await fetch(`${BASE}/pricing`);
  assert.equal(pRes.status, 200);
  const pHtml = await pRes.text();
  assert.ok(pHtml.includes('$79'), 'Pricing missing $79 annual plan');
  assert.ok(pHtml.includes('$149'), 'Pricing missing $149 lifetime plan');
  assert.ok(pHtml.includes('$2,400'), 'Pricing missing $2,400 clinic plan');
  assert.ok(!/50,000\+\s*users|100,000\+\s*happy/i.test(pHtml), 'Forbidden fake social proof detected');

  console.log('[verify-funnel] PASS — health, checkout, inquiry validation & honesty guardrails OK.');
}

run().catch((err) => {
  console.error('[verify-funnel] FAIL:', err);
  process.exit(1);
});
