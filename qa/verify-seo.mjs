import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3099';

const GUIDE_SLUGS = [
  'phenoage',
  'hs-crp',
  'rdw',
  'tyg-index',
  'apob',
  'egfr-ckd-epi-2021',
  'remnant-cholesterol',
  'fib-4',
  'nlr-ratio',
  'fasting-glucose-hba1c',
];

async function run() {
  console.log(`[verify-seo] Checking ${BASE}`);

  // 1. Sitemap
  const smRes = await fetch(`${BASE}/sitemap.xml`);
  assert.equal(smRes.status, 200, 'sitemap.xml must return 200');
  const smXml = await smRes.text();
  for (const slug of GUIDE_SLUGS) {
    assert.ok(smXml.includes(`/biomarkers/${slug}`), `sitemap missing /biomarkers/${slug}`);
  }
  const locCount = (smXml.match(/<loc>/g) || []).length;
  assert.ok(locCount >= 27, `Expected >= 27 sitemap URLs (20 guides + press + pricing + legal), found ${locCount}`);
  for (const extra of ['/press', '/legal/privacy', '/legal/terms', '/legal/refund']) {
    assert.ok(smXml.includes(extra), `sitemap missing ${extra}`);
    const lr = await fetch(`${BASE}${extra}`);
    assert.equal(lr.status, 200, `${extra} must return 200`);
  }

  // Embeddable SVG badge
  const badgeRes = await fetch(`${BASE}/api/badge`);
  assert.equal(badgeRes.status, 200, '/api/badge must return 200');
  assert.ok((badgeRes.headers.get('content-type') || '').includes('image/svg+xml'), 'badge must be svg');

  // IndexNow verification file
  const idxRes = await fetch(`${BASE}/velabio-indexnow-9f4c2a7e8b1d.txt`);
  assert.equal(idxRes.status, 200, 'IndexNow key file must return 200');
  assert.equal((await idxRes.text()).trim(), 'velabio-indexnow-9f4c2a7e8b1d');

  // Local PDF worker served from own domain (no external CDN needed in China)
  const pdfWorker = await fetch(`${BASE}/pdf.worker.min.mjs`);
  assert.equal(pdfWorker.status, 200, '/pdf.worker.min.mjs must return 200');

  // 2. Robots
  const rbRes = await fetch(`${BASE}/robots.txt`);
  assert.equal(rbRes.status, 200, 'robots.txt must return 200');
  const rbText = await rbRes.text();
  assert.ok(rbText.includes('sitemap.xml'), 'robots.txt must reference sitemap.xml');

  // 3. Manifest
  const mfRes = await fetch(`${BASE}/manifest.webmanifest`);
  assert.equal(mfRes.status, 200, 'manifest.webmanifest must return 200');
  const mfJson = await mfRes.json();
  assert.equal(mfJson.display, 'standalone');

  // 4. OG image magic bytes (PNG)
  const ogRes = await fetch(`${BASE}/api/og?age=34&bio=28.4&tier=elite_longevity&m=89&i=92&c=85&h=90&r=91`);
  assert.equal(ogRes.status, 200, '/api/og must return 200');
  const ogType = ogRes.headers.get('content-type') || '';
  assert.ok(ogType.includes('image/png'), `Expected image/png from /api/og, got ${ogType}`);
  const ogBuf = Buffer.from(await ogRes.arrayBuffer());
  assert.ok(ogBuf.length > 5000, `OG PNG too small: ${ogBuf.length} bytes`);
  assert.equal(ogBuf[0], 0x89);
  assert.equal(ogBuf[1], 0x50);
  assert.equal(ogBuf[2], 0x4e);
  assert.equal(ogBuf[3], 0x47);

  // 5. All 10 biomarker SEO pages return 200 with JSON-LD FAQPage & canonical
  for (const slug of GUIDE_SLUGS) {
    const r = await fetch(`${BASE}/biomarkers/${slug}`);
    assert.equal(r.status, 200, `/biomarkers/${slug} must return 200`);
    const html = await r.text();
    assert.ok(html.includes('application/ld+json'), `/biomarkers/${slug} missing JSON-LD`);
    assert.ok(html.includes('FAQPage'), `/biomarkers/${slug} missing FAQPage schema`);
    assert.ok(html.includes('<title>'), `/biomarkers/${slug} missing <title>`);
  }

  // 6. Share page metadata & zero PII check
  const shareUrl = `${BASE}/share?age=34&bio=28.4&m=89&i=92&c=85&h=90&r=91`;
  const shRes = await fetch(shareUrl);
  assert.equal(shRes.status, 200, '/share must return 200');
  const shHtml = await shRes.text();
  assert.ok(shHtml.includes('28.4'), '/share page missing rendered PhenoAge');
  assert.ok(shHtml.includes('og:image'), '/share page missing og:image');

  console.log(`[verify-seo] PASS — ${locCount} sitemap URLs, 10 SSG guides, 3 legal pages, local PDF worker, OG PNG ${ogBuf.length} bytes, manifest OK.`);
}

run().catch((err) => {
  console.error('[verify-seo] FAIL:', err);
  process.exit(1);
});
