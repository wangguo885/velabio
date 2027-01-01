# China Payment, Dual-Channel Alerts & Vulnerability Hardening (v1.1)

- **Date:** 2027-01-02
- **Verdict:** adopt
- **Ask from:** Close all 9 audited production/monetization/clinical leaks, enable mainland China RMB + global USD payments, auto-detect browser language across all routes, and wire dual-channel alerts to `13637632824@163.com` and 企业微信.
- **Outcome:** Shipped 2027-01-02. G1: 8/8 → 13/13 unit tests passing (`npm run test:clinical`, adding missing-marker transparency, sex-specific ranges, `<0.5` CRP / comma-grouped WBC/PLT / `µIU/mL` insulin / inline ref range parsing, HMAC license tamper/expiry, and honeypot checks). G2: `tsc --noEmit` 0 errors, `next build` 30/30 routes clean, local PDF worker served from `/pdf.worker.min.mjs`. G3: 13 → 16 sitemap URLs (+ `/legal/privacy`, `/legal/terms`, `/legal/refund`), `?lang=en` / `navigator.language` auto-detection on all routes, personal `localStorage` vault strictly isolated from demo personas. G4: live v1.1 APIs (`/api/health`, `/api/checkout`, `/api/checkout/verify`, `/api/webhook/stripe`, `/api/portal`, `/api/pay-confirm`, `/api/license/*`, `/api/inquiry`) wired to `13637632824@163.com` + 企业微信 webhook, zero fake charges (`P6`).

## Principles check
- [x] P1 — Peer-Reviewed Math Over Black-Box Scores: Adds explicit `isEstimated` notice whenever core PhenoAge markers are missing, plus sex-specific reference bands (Creatinine, HDL, ALT, AST).
- [x] P2 — Zero-Upload Privacy Over Server Analytics: Local `pdfjs-dist` worker (`/pdf.worker.min.mjs`) parses PDF blood reports strictly in browser memory; analytics uses cookie-free Vercel Web Analytics.
- [x] P3 — Day-0 Value Over Account Gatekeeping: Free tier keeps full PhenoAge dial, local PDF import, dual-zone bars, 9 derived indices, What-If simulator, PNG scorecard, 1st action lever, and 1 personal saved snapshot.
- [x] P4 — Bilingual Unit Tolerance Over Strict Input Formats: Auto-detects `navigator.language` across every route and parses `<0.5` CRP, comma-grouped counts, `µIU/mL` / `mIU/L` insulin, and inline parenthesized reference ranges.
- [x] P5 — High-Margin Web Distribution Over App Store Lock-In: Supports China RMB rails (external link or WeChat/Alipay QR + instant order confirmation) alongside Stripe Checkout & Billing Portal.
- [x] P6 — Verified Cash Over Simulated Revenue: Never fakes payments; license keys are HMAC-SHA256 signed (`VB1...`) and issued only after verified Stripe settlement or owner receipt verification.

## Goals check
- [x] G1 — Clinical Calculation Precision (`8/8` → `13/13` tests passing via `npm run test:clinical`).
- [x] G2 — Zero-Crash Production Reliability (30/30 Next.js routes built; `verify-e2e.mjs` asserts vault preservation & auto-locale).
- [x] G3 — Organic Acquisition & Shareability Readiness (13 → 16 sitemap URLs, 3 legal pages, local PDF import).
- [x] G4 — $1M ARR Commercial Funnel Readiness (dual-channel `13637632824@163.com` + 企业微信 alerts, Stripe + China RMB payment rails, signed license activation & rate limiting).

## Verification Notes
- Local `next build` produces 30/30 routes with zero TypeScript errors and zero `pdfjs-dist` SSR errors (`canvas: false` webpack alias + dynamic browser import).
- `/api/health` explicitly reports live configuration flags (`wecomConfigured`, `emailConfigured`, `stripeConfigured`, `chinaQrConfigured`, `licenseSecretConfigured`) so owner can confirm every credential immediately after pasting env vars into Vercel.
