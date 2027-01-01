# v2.0 Dark-Obsidian Reveal & 30-Second No-Lab Onboarding

- **Date:** 2027-01-02
- **Verdict:** adopt
- **Ask from:** Make **岁衡 · VelaBio** dramatically more visually compelling and effortless for first-time visitors (with or without a blood test in hand) while deploying newly configured `LICENSE_SIGNING_SECRET`.
- **Outcome:** Shipped 2027-01-02. G1: 13/13 → 14/14 unit tests passing (`evaluateQuickScreener` added). G2: `tsc --noEmit` 0 errors, `next build` 30/30 routes in 2.1s, headless Chrome E2E 0 console errors / 0 exceptions / 0 failed requests / 0 mobile overflow; Share Canvas PNG upgraded to Obsidian Glow (967 KB data URI). G3: media kit refreshed with v2.0 obsidian UI screenshots; live Vercel deploy activates `LICENSE_SIGNING_SECRET` + `WECOM_WEBHOOK_URL` + WeChat/Alipay QR codes. G4: added 30s no-lab funnel entry + 1-click habit simulator presets + top-3 plain-language culprits to improve first-session conversion.

## Principles check
- [x] P1 — Peer-Reviewed Math Over Black-Box Scores: The 30s habit screener explicitly outputs a transparent AHA/SLEEP/JAMA lifestyle risk range and never pretends to be Levine blood PhenoAge.
- [x] P2 — Zero-Upload Privacy Over Server Analytics: Drag-and-drop PDF import, quick screener, and Obsidian Glow scorecard all run 100% locally in the browser.
- [x] P3 — Day-0 Value Over Account Gatekeeping: Above-the-fold obsidian reveal stage puts live biological age, 3 entry paths, and 4 instant personas inside the first viewport with zero login.
- [x] P4 — Bilingual Unit Tolerance Over Strict Input Formats: Added hospital-sheet location hints (`血常规页 · RDW-CV`, `肝功能页 · ALB`) alongside EN/ZH + SI/US conversion.
- [x] P5 — High-Margin Web Distribution Over App Store Lock-In: Default Obsidian Glow 1080×1350 scorecard boosts social shareability on Xiaohongshu, WeChat Moments, and X.
- [x] P6 — Verified Cash Over Simulated Revenue: Activates owner's real `LICENSE_SIGNING_SECRET` in Vercel while keeping zero fabricated revenue claims.

## Goals check
- [x] G1 — Clinical Calculation Precision (`13/13` → `14/14` unit tests passing).
- [x] G2 — Zero-Crash Production Reliability (30/30 routes built, E2E 0 errors/0 overflow).
- [x] G3 — Organic Acquisition & Shareability Readiness (refreshed promo video & carousel PNGs with v2.0 obsidian UI).
- [x] G4 — $1M ARR Commercial Funnel Readiness (live `licenseSecretConfigured: true`, `wecomConfigured: true`, `chinaQrConfigured: true`).
