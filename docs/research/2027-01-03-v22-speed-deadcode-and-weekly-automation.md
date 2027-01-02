# v2.2 Speed Optimization, Dead-Code Purge, Error Boundaries & Weekly Update Automation

- **Date:** 2027-01-03
- **Verdict:** adopt
- **Ask from:** Make **岁衡 · VelaBio** dramatically faster, strip dead code, harden reliability, and schedule a recurring weekly product update loop focused on sustainable revenue (`$1M ARR` target path).
- **Outcome:** Shipped `v2.2.0` on 2027-01-03. Deleted dead `BioAgeHeroCard.tsx` (13.6 KB) and duplicate root QR copies (`public/alipay.jpg`, `public/wechat.png`, 259.9 KB total; `public/pay/` preserved). Split `biomarkers.ts` (69.7 KB) into lean client `biomarkers.ts` (16.9 KB, -75.8%) and server-only `guides.ts` (54.2 KB); passed lean summary props to `/biomarkers`. Dynamically split `ShareScorecardModal` (`ssr: false`), `LongitudinalChart`, and `ProtocolAndBrief`; wrapped 6 child components in `React.memo` and memoized workspace handlers. Pre-compiled parser regexes and switched PhenoAge partial substitution to scalar deltas. Added `error.tsx`, `global-error.tsx`, `not-found.tsx`, `next.config.ts` immutable static caching + `optimizePackageImports: ['lucide-react']`, trimmed unused font weights, and added reproducible `npm run bench`. **Measured before → after:** `/` First Load JS `178 kB` → **`152 kB`** (-14.6%); `/biomarkers` First Load JS `135 kB` → **`111 kB`** (-17.8%); `parseLabReportText(CN+US)` `18,357` → **`25,321–28,232 ops/sec`** (+37.9% to +53.8%); `buildClinicalReport` `70,314` → **`76,337 ops/sec`** (idle rerun, +8.6%). Single-call `calculatePhenoAge` stayed ~4 µs (`274,662` → `245,230–262,909 ops/sec`, within microbenchmark jitter). Established `docs/changelog/weekly-updates.md` and weekly Monday 09:00 Asia/Shanghai automation (`velabio-weekly-update`, created DISABLED pending user opt-in).

## Principles check
- [x] P1 — Peer-Reviewed Math Over Black-Box Scores: Golden Levine 2018 vector (`~42.24 yr`) and all 14 clinical/billing tests pass identically after scalar-delta optimization.
- [x] P2 — Zero-Upload Privacy Over Server Analytics: No lab values leave the device; error boundaries expose zero stack traces or user data; `public/pay/` stays excluded from GitHub.
- [x] P3 — Day-0 Value Over Account Gatekeeping: Faster initial load (`152 kB` vs `178 kB`) makes first-session hero reveal and 30-second screener even snappier.
- [x] P4 — Bilingual Unit Tolerance Over Strict Input Formats: Faster pre-compiled bilingual parser handles Chinese/US SI/US formats +38–54% faster with zero behavior regressions.
- [x] P5 — High-Margin Web Distribution Over App Store Lock-In: Server-only `guides.ts` keeps all 20 SSG SEO pages fast while cutting client JS payload and caching static assets for 1 year.
- [x] P6 — Verified Cash Over Simulated Revenue: Reported exact measured microbench ranges honestly (never inventing fake "100x" claims); weekly automation is created DISABLED per policy until explicitly enabled.

## Goals check
- [x] G1 — Clinical Calculation Precision (`14/14` unit tests passing, 0 `NaN`/`Infinity`, golden vectors exact).
- [x] G2 — Zero-Crash Production Reliability (`tsc --noEmit` 0 errors, `42/42` routes compiled, `error.tsx`/`global-error.tsx`/`not-found.tsx` added, `verify-e2e.mjs` 0 console errors / 0 exceptions / 0 failed requests / 0 mobile overflow).
- [x] G3 — Organic Acquisition & Shareability Readiness (`verify-seo.mjs` PASS: 27 sitemap URLs, 56 KB OG PNG, local PDF worker, `/biomarkers` JS down 17.8%).
- [x] G4 — $1M ARR Commercial Funnel Readiness (`verify-funnel.mjs` PASS on `v2.2.0`, weekly update cadence ready to rotate conversion/retention/speed/feature upgrades).
