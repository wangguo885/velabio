# 岁衡 · VelaBio Goals

> 状态：草案（待用户确认，尚未最终定稿；本轮按用户授权先行作为可撤回验收基线执行）。
> Status: Draft (pending explicit user sign-off; baseline measured honestly at kickoff on 2027-01-02).

## Project Goals

### G1 — Clinical Calculation Precision
- **Metric:** Golden-vector pass rate across Levine PhenoAge (2018), CKD-EPI 2021, TyG, HOMA-IR, Remnant-C, Non-HDL/ApoB discordance, TG/HDL, FIB-4, NLR, eAG, unit round-trips, and bilingual parser cases.
- **Baseline:** 0% (0/0 tests written; greenfield workspace) as of 2027-01-02.
- **Target:** 100% golden-vector pass rate (PhenoAge within ±0.15 yr of BioAge R reference `42.24 yr`) at v1 launch.
- **Guardrail:** 0 `NaN`, `Infinity`, or uncaught exceptions across adversarial fuzz inputs (`CRP = 0`, negatives, `NaN`, `Infinity`, missing optional labs).
- **Method:** `npm run test:clinical`

### G2 — Zero-Crash Production Reliability
- **Metric:** Runtime error count (`console.error`, `Runtime.exceptionThrown`, HTTP `>= 400`) and core route HTTP 200 rate across desktop (`1440×900`) and mobile (`390×844`).
- **Baseline:** Not deployed (0 live routes, 0 automated E2E checks) as of 2027-01-02.
- **Target:** 0 console errors, 0 uncaught exceptions, 0 failed asset/API requests, and 100% HTTP 200 across `/`, `/biomarkers`, `/biomarkers/phenoage`, `/pricing`, `/share`, and `/api/health` on both local production build and live Vercel deployment by v1 launch.
- **Guardrail:** `npm run typecheck` and `npm run build` exit 0 with TypeScript `strict: true`.
- **Method:** `npm run verify:e2e` (plus live HTTPS curl verification against deployed Vercel URL)

### G3 — Organic Acquisition & Shareability Readiness
- **Metric:** Count of indexable programmatic SEO biomarker pages, dynamic OG image endpoint status, downloadable Canvas scorecard capability, live public deployment URLs, and rendered media assets.
- **Baseline:** 0 SEO pages, 0 OG endpoints, 0 public URLs, 0 media assets as of 2027-01-02.
- **Target:** 10 SSG `/biomarkers/[slug]` pages with JSON-LD `FAQPage`, working `/api/og` PNG response, 1080×1350 + 1200×630 Canvas scorecard export, live Vercel + GitHub URLs, 4-slide 1080×1350 carousel PNGs, and 1 rendered 1080×1920 MP4 promo video at v1 launch.
- **Guardrail:** 0 raw blood values or PII included in default `/share` URLs or rendered default scorecards.
- **Method:** `npm run verify:seo`

### G4 — $1M ARR Commercial Funnel Readiness
- **Metric:** Working self-serve pricing tiers ($0 Free Core, $79/yr Pro Annual, $149 Founding Lifetime, $2,400/yr Clinic), validated `POST /api/checkout` (Stripe-ready + transparent beta fallback), and `POST /api/inquiry` B2B lead capture.
- **Baseline:** $0 MRR, 0 pricing pages, 0 checkout/inquiry APIs as of 2027-01-02.
- **Target:** 100% funnel endpoints passing validation & error-handling tests at v1 launch, paired with documented unit-economics path requiring ~13,088 net annual Pro subscribers (or 10,000 Pro + 100 Clinic seats) to reach $1,000,000 ARR.
- **Guardrail:** 0 fabricated revenue totals, 0 fake Stripe success states when keys are absent, and 0 invented subscriber counts or testimonials on rendered pages.
- **Method:** `npm run verify:funnel`

## Subsystem Goals

### Clinical Engine & Bilingual Parser → serves G1
- **Metric:** Parser extraction accuracy on Quest English, MyChart multiline, and Chinese hospital report fixtures + unit conversion round-trip max error.
- **Baseline:** 0% (not yet implemented) as of 2027-01-02.
- **Target:** 100% exact field extraction across fixture reports with round-trip conversion drift `< 1e-3`.
- **Guardrail:** 0 crashes on malformed, empty, or mixed-punctuation lab paste text.
- **Method:** `npm run test:clinical`

### Web/PWA App & Production Deploy → serves G2
- **Metric:** Interactive DOM flow pass rate (EN/ZH switch, SI/US toggle, persona load, smart parse, What-If slider delta, Canvas PNG render) + valid PWA manifest + clean production build.
- **Baseline:** Not built as of 2027-01-02.
- **Target:** 6/6 core interactive E2E assertions passing with 0 horizontal overflow on `390×844` mobile and `1440×900` desktop.
- **Guardrail:** `next build` exits 0 and `vercel logs` shows 0 runtime errors post-deploy.
- **Method:** `npm run verify:e2e`

### Programmatic SEO & Viral Scorecard Engine → serves G3
- **Metric:** Sitemap URL count, JSON-LD schema validity, `/api/og` PNG magic-byte verification, and media kit asset count.
- **Baseline:** 0 indexed URLs and 0 media assets as of 2027-01-02.
- **Target:** `>= 13` URLs in `/sitemap.xml` (home, pricing, library, 10 biomarker guides), valid `image/png` from `/api/og`, and 100% default Privacy Shield ON in Canvas scorecard.
- **Guardrail:** 0 raw blood marker query keys (`glucose`, `crp`, `albumin`, `creatinine`, `rdw`, `wbc`, `alp`, `mcv`, `lymph`) present in generated `/share` URLs.
- **Method:** `npm run verify:seo`

### Checkout, Pricing & GTM Launch Kit → serves G4
- **Metric:** API schema validation coverage (`200` valid, `400` invalid) for `/api/checkout` and `/api/inquiry`, plus completeness of global/China/B2B launch kit docs.
- **Baseline:** 0 APIs and 0 GTM docs as of 2027-01-02.
- **Target:** 100% API contract pass rate and 5 complete launch documents referencing the exact live Vercel and GitHub URLs.
- **Guardrail:** Response JSON explicitly reports `stripeConfigured: false` and `mode: "founding_beta"` whenever Stripe env vars are missing.
- **Method:** `npm run verify:funnel`

## Met Goals
*(None yet — first launch in progress.)*
