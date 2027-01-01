# Global Launch Copy — 岁衡 · VelaBio

> Live URL: `https://velabio.vercel.app`  
> GitHub: `https://github.com/wangguo885/velabio`  
> Gallery Asset: `launch/media/producthunt-gallery-1280x800.png`  
> OG Card: `launch/media/og-card-1200x630.png`

---

## 1. Product Hunt Launch

- **Tagline (59 chars):** `Your labs said "Normal." Science tells the real bio-age.`
- **Topics:** Health & Fitness, Longevity, Privacy, Open Source, Web App
- **First Maker Comment:**
> Hey PH! I kept seeing the same frustration in longevity communities: you pay for an annual blood test, the clinic stamps every line "Normal", and yet your fasting glucose (99 mg/dL), hs-CRP (2.3 mg/L), RDW (13.8%), and ApoB are quietly accelerating biological aging.
>
> So I built **VelaBio (岁衡)** — a free, privacy-first web OS powered strictly by **peer-reviewed equations**:
> - **Levine PhenoAge (2018)** with exact Gompertz scaling & `mg/L → mg/dL` CRP conversion
> - **CKD-EPI 2021** race-free eGFR
> - **TyG Index & HOMA-IR** insulin resistance proxies
> - **Remnant Cholesterol, Non-HDL & ApoB Discordance** detection
> - **FIB-4** liver fibrosis & **NLR** immune ratios
>
> **Zero uploads:** Everything computes locally in your browser. Share links never contain raw blood numbers.
> **Bilingual SI/US:** Paste raw Quest, LabCorp, MyChart, or Chinese hospital report text and watch it auto-convert instantly.
>
> Try it free (no login): https://velabio.vercel.app  
> Source & formula audit: https://github.com/wangguo885/velabio

---

## 2. Hacker News (`Show HN`)

- **Title:** `Show HN: Zero-upload Levine PhenoAge & blood biomarker calculator (EN/ZH, SI/US)`
- **Body:**
> I built VelaBio (https://velabio.vercel.app), a client-side blood biomarker longevity analyzer built on exact peer-reviewed clinical equations rather than opaque "wellness scores."
>
> A few technical quirks we hit and audited during implementation:
> 1. **Gompertz scaling trap:** Several online calculators forget to divide `exp(120 * gamma) - 1` (`1.51714`) by `gamma = 0.007692696`, producing broken mortality probabilities.
> 2. **hs-CRP unit trap:** Most modern labs report hs-CRP in `mg/L`, while Levine (2018) fits `ln(CRP in mg/dL)`. Skipping `/ 10` shifts `xb` by `0.09537 * ln(10)`.
> 3. **Underflow avoidance:** We compute `-ln(1 - M) = scale * exp(xb)` directly so extreme inputs never hit `ln(0)`.
> 4. **Privacy-by-design:** Zero backend lab storage; `/share` encodes only summary scores (`age`, `bio`, 5 organ subscores) and never raw labs.
>
> Tests (`node:test`) verify the BioAge R package golden vector, adversarial fuzz inputs (`CRP = 0`, `NaN`, `Infinity`), SI↔US round-trips, and bilingual lab text parsing. Source: https://github.com/wangguo885/velabio
>
> Feedback on the equations, UX, or unit edge cases very welcome.

---

## 3. Reddit (`r/longevity`, `r/Biohackers`, `r/PeterAttia`)

- **Title:** `Built a free, zero-upload blood biomarker tool (Levine PhenoAge, ApoB discordance, TyG, FIB-4) that works with US & SI labs`
- **Body:**
> If you track routine bloodwork without paying $365–$489/yr for bundled memberships (or live outside the US), I built a clean browser-based tool that runs strictly locally with zero account required:
>
> https://velabio.vercel.app
>
> What it does:
> - Calculates exact **Levine PhenoAge (2018)** + per-biomarker year attribution (e.g. seeing whether RDW, hs-CRP, or glucose is adding the most years)
> - Shows **Dual-Zone Bars** comparing Hospital Reference vs Longevity Optimal side by side
> - Automatically derives **9 indices labs don't print**: CKD-EPI 2021 eGFR, TyG, HOMA-IR, Remnant-C, Non-HDL + ApoB discordance flag, TG/HDL, FIB-4, NLR, eAG
> - **What-If Sliders** to simulate how much lowering glucose/CRP/RDW moves your PhenoAge
> - Auto-parses raw pasted Quest/LabCorp/SI text & prints a clean 1-page Clinician Brief
>
> No data leaves your browser. Open to feedback on optimal range citations or additional indices you'd want (considering Cystatin C eGFR & PhenoAge v2 next).

---

## 4. X / Twitter Launch Thread

**Tweet 1:**
Your annual blood test said "Normal."
Peer-reviewed aging science says you're quietly +4.1 years older.

So I built **VelaBio** — a free, zero-upload biological age OS using exact published clinical formulas.

Try it in 60s (no login): https://velabio.vercel.app 🧵

**Tweet 2:**
Hospital ranges detect *disease*, not *aging speed*:
• Fasting Glucose: < 100 vs optimal 75–89 mg/dL
• hs-CRP: < 3.0 vs optimal < 0.6 mg/L
• RDW: < 14.5% vs optimal < 12.8%
• ApoB: < 100 vs optimal < 75 mg/dL

**Tweet 3:**
I got tired of online PhenoAge calculators getting the math wrong (forgetting `/ gamma` in Gompertz scaling or failing to convert `hs-CRP mg/L → mg/dL`).

Every equation in VelaBio is open, unit-tested against BioAge R reference vectors, and linked to its DOI/journal.

**Tweet 4:**
Zero server uploads. No $365/yr mandatory blood draw subscription.
Works globally with US (`mg/dL`) AND international SI (`mmol/L`, `µmol/L`, `g/L`) reports.

Generate a privacy-safe scorecard & see your top aging levers here: https://velabio.vercel.app
