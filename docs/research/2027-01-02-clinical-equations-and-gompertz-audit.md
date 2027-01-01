# Clinical Equations & Gompertz Scaling Audit

- **Date:** 2027-01-02
- **Verdict:** adopt
- **Ask from:** Select and verify exact peer-reviewed clinical algorithms for **岁衡 · VelaBio** without black-box scores or numerical bugs.
- **Outcome:** Shipped 2027-01-02. G1: 0% → 100% (8/8 tests passing via `npm run test:clinical`, Levine reference PhenoAge = `42.2 yrs` within ±0.15 yr of BioAge R, SI↔US round-trip drift `< 1e-4`, 0 `NaN`/exceptions across fuzz inputs). G2: `tsc --noEmit` 0 errors, `next build` 22/22 static pages, headless Chrome E2E 0 console errors / 0 exceptions / 0 failed requests / 0 overflow on `1440×900` & `390×844`.

## Falsifiable Claim
Implementing the exact published equations for **Levine PhenoAge (2018)**, **CKD-EPI 2021 race-free eGFR**, **TyG**, **HOMA-IR**, **Remnant Cholesterol**, **Non-HDL/ApoB**, **TG/HDL**, **FIB-4**, **NLR**, and **eAG** in pure TypeScript with automatic SI ↔ US conversion achieves `<= ±0.15 yr` agreement against published BioAge R reference vectors and zero `NaN`/`Infinity` errors under adversarial fuzzing (`P1`, `P2`, `P4`, `G1`, `G2`).

## Principles check
- [x] P1 — Peer-Reviewed Math Over Black-Box Scores: Every metric traces to a primary peer-reviewed paper.
- [x] P2 — Zero-Upload Privacy Over Server Analytics: All computation runs deterministically client-side in pure TypeScript.
- [x] P4 — Bilingual Unit Tolerance Over Strict Input Formats: Handles both US conventional units and Chinese/SI units transparently.

## Goals check
- [x] G1 — Clinical Calculation Precision (baseline: 0% tests; target: 100% golden-vector pass rate ±0.15 yr, 0 `NaN`/exceptions).
- [x] G2 — Zero-Crash Production Reliability (zero runtime exceptions in browser/Node).

## Verified Equations & Known Implementation Pitfalls

### 1. Levine PhenoAge (Levine et al., *Aging* 2018; `BioAge` R package)
Required internal units: Albumin `g/L`, Creatinine `µmol/L`, Fasting Glucose `mmol/L`, CRP `mg/dL` (**NOT `mg/L`!**), Lymphocyte `%`, MCV `fL`, RDW `%`, ALP `U/L`, WBC `10^9/L`, Age `years`.

```text
xb = -19.90667
   - 0.03359 * albumin_gL
   + 0.00951 * creatinine_umolL
   + 0.19532 * glucose_mmolL
   + 0.09537 * ln(crp_mgdL)
   - 0.01200 * lymphocyte_pct
   + 0.02676 * mcv_fL
   + 0.33062 * rdw_pct
   + 0.00187 * alp_UL
   + 0.05542 * wbc_10e9L
   + 0.08035 * age_years

gamma = 0.007692696
scale = (exp(120 * gamma) - 1) / gamma        // ≈ 197.21814
negLnOneMinusM = scale * exp(xb)              // avoids ln(1 - M) underflow when M → 1
M = 1 - exp(-negLnOneMinusM)                  // 10-year cumulative mortality probability
PhenoAge = 141.50225 + ln(0.0055305 * negLnOneMinusM) / 0.090165
```

**Critical pitfalls prevented:**
1. **Gompertz scaling omission trap:** Some blog posts mistakenly write `exp(xb) * 1.51714` forgetting to divide by `gamma = 0.007692696`. Using the full expression `(exp(120 * gamma) - 1) / gamma ≈ 197.21814` matches the `BioAge` reference (`Age 50, Alb 44 g/L, Creat 79.56 µmol/L, Gluc 5.0 mmol/L, hs-CRP 1.0 mg/L, Lymph 30%, MCV 90, RDW 13, ALP 70, WBC 6.0` → `xb ≈ -9.04`, `M ≈ 0.0232`, `PhenoAge ≈ 42.24 yrs`).
2. **hs-CRP unit trap (`mg/L` vs `mg/dL`):** Most Chinese and modern US labs report hs-CRP in `mg/L`. Dividing by `10` converts `mg/L` → `mg/dL` before `ln()`.
3. **`CRP = 0` singularity trap:** Lower-clamping `crp_mgdL` at `0.005` (`hs-CRP = 0.05 mg/L`) prevents `-Infinity` / `NaN`.
4. **Floating-point underflow trap:** Computing `negLnOneMinusM = scale * exp(xb)` directly instead of `-ln(1 - M)` guarantees numerical stability even at extreme mortality probabilities.

### 2. Derived Clinical Indices
- **CKD-EPI 2021 Race-Free eGFR** (Inker et al., *NEJM* 2021): `142 * min(Scr/k, 1)^a * max(Scr/k, 1)^(-1.200) * 0.9938^age * sexFactor` (`female`: `k=0.7, a=-0.241, sexFactor=1.012`; `male`: `k=0.9, a=-0.302, sexFactor=1.0`). Units: `Scr` in `mg/dL`.
- **TyG Index** (Simental-Mendía & Guerrero-Romero, 2008): `ln((TG_mgdL * Glucose_mgdL) / 2)`. Optimal `< 8.0`, insulin resistance risk `>= 8.5`.
- **HOMA-IR** (Matthews et al., 1985): `(Glucose_mgdL * Insulin_uUmL) / 405`. Optimal `< 1.0`, IR risk `>= 2.5`.
- **Remnant Cholesterol** (Varbo et al., *JACC* 2013): `max(0, TC - HDL - LDL)` in `mg/dL`. Optimal `< 20 mg/dL`, elevated `>= 30 mg/dL`.
- **Non-HDL & ApoB Discordance** (Sniderman et al., *JAMA Cardiol* 2019): `Non-HDL = max(0, TC - HDL)`. Flags discordance when `LDL < 100 mg/dL` while `ApoB >= 90 mg/dL` or `Non-HDL >= 130 mg/dL`.
- **TG/HDL Ratio** (McLaughlin et al., *Ann Intern Med* 2003): `TG_mgdL / HDL_mgdL`. Optimal `< 1.5`, IR risk `>= 3.0`.
- **FIB-4 Liver Fibrosis** (Sterling et al., *Hepatology* 2006 / AASLD): `(age * AST) / (platelets_10e9L * sqrt(ALT))`. Low risk `< 1.30`, high risk `>= 2.67` (`>= 2.0` if age `> 65`).
- **NLR** (Fest et al., 2019): `neutrophilPct / lymphocytePct`. Optimal `1.0–2.1`, elevated `>= 3.0`.
- **eAG** (Nathan et al., *Diabetes Care* 2008): `28.7 * HbA1c - 46.7` mg/dL.

## Guardrail Analysis
All clinical indices include explicit reference intervals, non-diagnostic disclaimers, and hard bounds checks against zero denominators and non-finite inputs.
