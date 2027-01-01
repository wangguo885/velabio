# 岁衡 · VelaBio Design Principles

> 状态：草案（待用户确认，尚未最终定稿；本轮按用户授权先行作为可撤回决策基线执行）。
> Status: Draft (pending explicit user sign-off; applied as a reversible baseline for this execution).

## P1 — Peer-Reviewed Math Over Black-Box Scores
- **Rule:** When proprietary composite health scores conflict with published clinical equations, use exact peer-reviewed formulas with DOI/journal citations over opaque scoring algorithms.
- **Because:** Health-conscious users and clinicians distrust black-box "AI wellness ages"; transparent, reproducible equations (Levine PhenoAge 2018, CKD-EPI 2021, TyG, HOMA-IR, Remnant-C, FIB-4, NLR) create clinical defensibility and organic citation links.
- **Example:** We reject invented "proprietary Vitality Score = 78" formulas and instead display exact Levine PhenoAgeAccel with per-biomarker year attribution derived directly from partial substitution.

## P2 — Zero-Upload Privacy Over Server Analytics
- **Rule:** When cloud telemetry or server-side lab storage conflicts with medical privacy, compute and store all blood biomarkers strictly on-device over transmitting raw lab values to any server.
- **Because:** Users hesitate to upload blood test PDFs or identifiable hospital reports to unknown indie startups; zero-upload architecture eliminates HIPAA/GDPR raw-PHI custody risk and becomes a sharp competitive moat vs cloud-heavy labs.
- **Example:** The `/share` link encodes only summary scores (`age`, `bio`, 5 organ subscores, tier) and never raw glucose, CRP, creatinine, or personal names.

## P3 — Day-0 Value Over Account Gatekeeping
- **Rule:** When account creation or hard paywalls conflict with first-session insight, allow instant PhenoAge calculation, sample clinical personas, and scorecard sharing over forcing registration before showing results.
- **Because:** In web distribution, forcing email/password sign-up before delivering an "aha moment" collapses top-of-funnel conversion and stops viral scorecard loops before they start.
- **Example:** Landing on `/` loads a realistic clinical persona immediately with live Biological Age Dial, Dual-Zone Range Bars, and What-If Simulator with zero login required.

## P4 — Bilingual Unit Tolerance Over Strict Input Formats
- **Rule:** When strict US-only lab units (`mg/dL`, `g/dL`) conflict with SI/Chinese hospital units (`mmol/L`, `g/L`, `µmol/L`, `mg/L`), auto-detect and convert transparently over rejecting pasted or international reports.
- **Because:** Most high-value longevity apps target only US Quest/LabCorp formats, leaving Chinese and international SI lab users with broken calculators and 10x unit errors (especially hs-CRP `mg/L` vs `mg/dL`).
- **Example:** Pasting `空腹血糖 5.4 mmol/L` or `Fasting Glucose 97 mg/dL` produces the identical Levine PhenoAge result while explicitly displaying the exact internal conversion.

## P5 — High-Margin Web Distribution Over App Store Lock-In
- **Rule:** When 30% mobile app store commissions and install friction conflict with viral web distribution, ship web-first SSR/PWA with programmatic SEO and direct Stripe web checkout over native-only App Store launches.
- **Because:** Web checkout retains ~97% net revenue before infrastructure vs 70–85% on mobile stores, and instant shareable URLs turn every scorecard and biomarker guide into an organic acquisition landing page.
- **Example:** We build 10 SSG/SSR `/biomarkers/[slug]` SEO pages, a standalone PWA manifest, dynamic `/api/og` previews, and direct `POST /api/checkout` Stripe sessions instead of locking the core behind an iOS binary.

## P6 — Verified Cash Over Simulated Revenue
- **Rule:** When preview unlock flows or projected revenue conflict with financial truthfulness, count only verified Stripe settlements and signed invoices over demo checkouts, waitlist clicks, or forecast ARR.
- **Because:** Simulated payments and inflated traction claims destroy founder trust and distort go-to-market decisions; clean accounting makes it immediately clear what is live versus what awaits Stripe activation.
- **Example:** When `STRIPE_SECRET_KEY` is unset, `POST /api/checkout` transparently returns `mode: "founding_beta"` and never displays a fake "Payment Successful" receipt or fabricated subscriber count.

## Changelog
- 2027-01-02: Initial 6-principle draft created to resolve core product, privacy, math, distribution, and revenue tradeoffs pending user sign-off.
