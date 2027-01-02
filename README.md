<div align="center">

# 岁衡 · VelaBio

### Your hospital labs said "Normal." Science tells the real biological age.
**体检报告显示「全部正常」？看看你的身体，到底几岁了。**

[![Live App](https://velabio.vercel.app/api/badge)](https://velabio.vercel.app)

**[🚀 Try Live Calculator Free → https://velabio.vercel.app](https://velabio.vercel.app)** · **[📊 Biomarker Library (20 Guides)](https://velabio.vercel.app/biomarkers)** · **[🤝 Creator 30% Affiliate](/press)**

<img src="https://raw.githubusercontent.com/wangguo885/velabio/main/launch/media/producthunt-gallery-1280x800.png" alt="VelaBio Obsidian Reveal UI" width="880" />

</div>

---

## Why VelaBio?
- **100% On-Device Privacy:** Zero raw blood values ever leave your browser. Even local PDF extraction runs strictly in client memory (`/pdf.worker.min.mjs`).
- **Effortless Onboarding:** Drop a blood test PDF, paste messy Quest/LabCorp/Chinese hospital text, enter guided labs with sheet-location hints, or take the **30-second No-Lab Habit Screener**.
- **Dark-Obsidian Reveal & Viral Share Cards:** Dynamic color-reactive biological age dial + **Obsidian Glow** 1080×1350 / 1200×630 PNG scorecards with default Privacy Shield (zero raw labs exposed).
- **20 Programmatic Bilingual SEO Guides:** Peer-reviewed formulas, hospital vs longevity optimal tables, and JSON-LD `FAQPage` schemas at `https://velabio.vercel.app/biomarkers`.
- **Full Monetization Stack:** Free Core + Pro Annual (`¥128/yr` / `$79/yr`) + Founding Lifetime (`¥299` / `$149`) + B2B Clinic (`¥9,800/yr` / `$2,400/yr`), WeChat/Alipay QR verification, Stripe Checkout + Billing Portal, HMAC-SHA256 signed `VB1...` license keys, and dual-channel `163 SMTP` + `企业微信` notifications.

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

## Verification & Local Development

```bash
npm install
npm run test:clinical   # 14 golden-vector, fuzz, parser, screener & HMAC license tests
npm run typecheck       # strict TypeScript check
npm run build           # Next.js 15 production build (40+ routes)
npm run issue-key -- --email user@example.com --tier pro_annual
```

## Medical Disclaimer
VelaBio is an educational preventive wellness tool grounded in published research. It does not diagnose, treat, or replace licensed medical advice.
