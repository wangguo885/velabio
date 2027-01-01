# Niche Selection & $1M ARR Unit Economics

- **Date:** 2027-01-02
- **Verdict:** adopt
- **Ask from:** User mandate to build a health app capable of reaching $1,000,000 ARR with autonomous promotion.
- **Outcome:** Shipped 2027-01-02. G3: 0 → 13 sitemap URLs (10 SSG `/biomarkers/[slug]` guides), live `/api/og` PNG (56,024 B), 1080×1350/1200×630 Canvas scorecard, 4 carousel PNGs + 1.32 MB 1080×1920 MP4, live Vercel (`https://velabio.vercel.app`, HTTP 200 public), public GitHub (`wangguo885/velabio`). G4: 0 → 4 pricing tiers ($0/$79/$149/$2,400), `/api/checkout` & `/api/inquiry` validated live with guardrail `stripeConfigured: false`, realized revenue honestly $0.00 pending owner Stripe keys.

## Falsifiable Claim
Shipping **岁衡 · VelaBio** — a global bilingual (EN + 简体中文), zero-upload, BYO-Labs Biological Age & Longevity OS priced at **$79/yr Pro web subscription**, **$149 Founding Lifetime**, and **$2,400/yr B2B Clinic seats** — reaches $1,000,000 ARR with far lower download volume and higher gross margins than a $19.99/yr native iOS micro-utility, while remaining consistent with `P1`–`P6` and measurable via `G3` and `G4`.

## Principles check
- [x] P1 — Peer-Reviewed Math Over Black-Box Scores: Anchors differentiation in published clinical equations (Levine PhenoAge, CKD-EPI 2021, TyG, ApoB, FIB-4) rather than generic habit streaks.
- [x] P2 — Zero-Upload Privacy Over Server Analytics: Client-side-only architecture avoids raw medical data custody liabilities that sink indie startups.
- [x] P3 — Day-0 Value Over Account Gatekeeping: Instant calculator + sample personas remove onboarding friction.
- [x] P4 — Bilingual Unit Tolerance Over Strict Input Formats: Captures both US (`mg/dL`) and China/EU (`mmol/L`, `µmol/L`, `g/L`) lab markets from day one.
- [x] P5 — High-Margin Web Distribution Over App Store Lock-In: Direct Stripe web checkout keeps ~97% vs 70–85% on mobile stores and enables programmatic SEO + dynamic OG virality.
- [x] P6 — Verified Cash Over Simulated Revenue: Pricing and checkout clearly distinguish live Stripe settlements from pre-Stripe founding access.

## Goals check
- [x] G3 — Organic Acquisition & Shareability Readiness (baseline: 0 pages/URLs/assets; target: 10 SEO guides, OG image, Canvas card, live Vercel + GitHub, media kit).
- [x] G4 — $1M ARR Commercial Funnel Readiness (baseline: $0 MRR, 0 APIs; target: live tiered funnel + B2B clinic inquiry + verified API validation).

## Evidence & Market Comparison
Cheapest falsifying check (rung 1: published market benchmarks & unit-economics math, thresholds set in advance: reject any niche requiring > 1M annual installs or requiring physical lab logistics / physician prescriptions).

| Niche Candidate | Typical Price | Net ARPU / yr (after fees) | Active Subs for $1M ARR | Est. Installs @ 2.9% D35 CVR | Killing Risk / Advantage |
| --- | --- | --- | --- | --- | --- |
| Generic habit / water / step tracker | $29/yr (iOS) | ~$24 | ~41,667 | ~1,436,000 | Saturated commodity; brutal churn |
| GLP-1 shot tracker (Shotsy clones) | $19.99/yr (iOS) | ~$16.50 | ~60,606 | ~2,090,000 | Shotsy hit $1M ARR in 8 mo (May 2024–Jan 2025), but >100 clones flooded stores by late 2026 |
| Full-stack diagnostics (Function Health / InsideTracker) | $365–$489/yr | Lab COGS intensive | ~3,000–4,000 | US-only ops | Function hit $100M+ ARR ($2.5B valuation Nov 2025) proving massive demand, but US Quest logistics & high CAC block solo founders |
| **BYO-Labs Longevity OS (岁衡 · VelaBio)** | **$79/yr web + $2,400/yr Clinic** | **~$76.40 B2C / ~$2,328 B2B** | **13,088 B2C** (or **10,000 B2C + 100 Clinics**) | **~451k web visits @ 2.9% CVR** (~211k @ 6.2% top-quartile) | **Zero lab COGS, global EN+ZH TAM, 97% gross margin, SEO + OG viral loop** |

Benchmark sources:
- RevenueCat State of Subscription Apps (Health & Fitness): median download-to-paid D35 = **2.9%**, top quartile = **6.2%**, median trial-to-paid = **37.7%**, annual plans = **68%** of category revenue, front-loaded D14 = **73%** of D60 revenue.
- Function Health (Nov 2025 Series B, $298M at $2.5B valuation): lowered annual membership from $499 to **$365/yr** ($1/day), proving mainstream willingness to pay for biomarker-driven longevity software — while leaving a massive price and privacy gap for international & BYO-lab users.
- InsideTracker: **$489/yr** Ultimate + Subscription tier, confirming premium price anchoring.

## Hybrid Path to $1,000,000 ARR (G4)
1. **B2C Pro Annual ($79/yr, ~$76.40 net after Stripe 2.9% + $0.30):** 10,000 active subscribers = **$764,000/yr**.
2. **B2B Longevity Clinics & Executive Wellness ($2,400/yr, ~$2,328 net):** 100 clinics (25–50 patient seats/clinic) = **$232,800/yr**.
3. **Founding Lifetime ($149 one-time, capped early cashflow bridge):** 200 seats = **$28,800** immediate non-dilutive launch cashflow (reinvested into top-performing UGC/SEO).
4. Combined Year-1 run-rate target: **$1,025,600** (note: strictly a modeled commercial plan, NOT realized revenue per `P6`).

## Guardrail Analysis
- Zero medical diagnosis claims; prominent non-diagnostic disclaimer on UI and printable Clinician Brief.
- Zero fake payment receipts or fabricated social proof before Stripe keys are live (`P6`).
- Zero raw blood values sent to server or share URLs (`P2`).
