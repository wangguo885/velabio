# 岁衡 · VelaBio — Clinical Biological Age & Blood Biomarker OS

> **Your hospital labs said "Normal". Peer-reviewed aging science tells the real story.**  
> 体检报告显示「全部正常」？用顶级衰老论文模型，60 秒算出你的真实生物年龄。

- **Privacy:** 100% on-device computation (`localStorage` + JSON export). Zero raw blood values ever leave the browser.
- **Bilingual:** Instant EN ↔ 简体中文 & SI (`mmol/L`, `g/L`, `µmol/L`, `mg/L`) ↔ US (`mg/dL`, `g/dL`) auto-detection and conversion.
- **Commercial Stack:** Free Core Calculator + `$79/yr` Pro Annual + `$149` Founding Lifetime + `$2,400/yr` B2B Clinic Pilot (Stripe Checkout-ready with transparent beta fallback).

## Peer-Reviewed Equations Implemented

| Metric / Index | Source Paper | What It Reveals |
| --- | --- | --- |
| **Levine PhenoAge** | Levine et al., *Aging* (2018) | Biological age & 10-year mortality probability from 9 routine biomarkers |
| **CKD-EPI 2021 eGFR** | Inker et al., *NEJM* (2021) | Race-free kidney filtration rate adjusted for age and sex |
| **TyG Index** | Simental-Mendía & Guerrero-Romero (2008) | Insulin resistance proxy from fasting triglycerides & glucose |
| **HOMA-IR** | Matthews et al., *Diabetologia* (1985) | Hepatic/cellular insulin resistance from fasting glucose & insulin |
| **Remnant Cholesterol** | Varbo et al., *JACC* (2013) | Atherogenic & inflammation-driving cholesterol (`TC − HDL − LDL`) |
| **Non-HDL & ApoB Discordance** | Sniderman et al., *JAMA Cardiol* (2019) | Detects high atherogenic particle count behind normal LDL-C |
| **TG / HDL Ratio** | McLaughlin et al., *Ann Intern Med* (2003) | Surrogate marker for small dense LDL & insulin resistance |
| **FIB-4 Fibrosis Index** | Sterling et al., *Hepatology* (2006) | Non-invasive liver fibrosis screening score (AASLD cutoffs) |
| **NLR Immune Ratio** | Fest et al., *Eur J Epidemiol* (2019) | Innate vs adaptive immune balance (`NEUT% / LYMPH%`) |
| **eAG** | Nathan et al., *Diabetes Care* (2008) | Estimated 90-day average glucose from HbA1c |

## Key Features
- **Instant Guided Entry + Smart Bilingual Paste Parser:** Paste messy text from Quest Diagnostics, LabCorp, MyChart, or Chinese hospital reports — auto-detects aliases and converts SI/US units accurately (including `hs-CRP mg/L → mg/dL` for Levine).
- **Dual-Zone Range Bars:** Visually contrasts grey **Hospital Reference Ranges** ("not sick") against emerald **Longevity Optimal Zones**.
- **Interactive What-If Reversal Simulator:** Drag biomarker sliders and watch exact Levine PhenoAge recalculate live, ranked by a **Biomarker Leverage Waterfall Chart**.
- **90-Day Evidence-Graded Protocol & Clinician Brief:** Prioritized Grade A / B actions with citations + print/PDF-ready "Top 3 Questions for Your Physician".
- **Privacy-Safe Viral Scorecards:** Export 1080×1350 (Xiaohongshu / IG) & 1200×630 (X / LinkedIn) PNGs + dynamic `/share` OpenGraph URLs containing **zero raw blood values**.
- **Programmatic SEO Hub:** 10 static `/biomarkers/[slug]` pages with `FAQPage` & `MedicalWebPage` JSON-LD schemas, `sitemap.xml`, `robots.txt`, and standalone PWA manifest.

## Local Development & Verification

```bash
npm install
npm run test:clinical   # 8 golden-vector, fuzz, unit-conversion & parser tests
npm run typecheck       # strict TypeScript check
npm run build           # Next.js 15 production build
```

## Optional Production Environment Variables

See `.env.example`:
- `NEXT_PUBLIC_SITE_URL` — canonical public domain (auto-detected on Vercel)
- `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID_ANNUAL`, `STRIPE_PRICE_ID_LIFETIME` — enables live Stripe Checkout in `POST /api/checkout` (runs transparently in Founding Beta Preview mode when unset)
- `LEAD_WEBHOOK_URL` — optional Slack/Discord/Zapier webhook for B2B Clinic & Founding inquiries (`POST /api/inquiry`)

## Medical Disclaimer
VelaBio is an educational preventive wellness tool grounded in published research. It does not diagnose, treat, or replace licensed medical advice.
