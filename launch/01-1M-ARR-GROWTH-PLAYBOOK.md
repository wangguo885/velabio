# 岁衡 · VelaBio — $1,000,000 ARR Growth Playbook

> **Live Production App:** https://velabio.vercel.app  
> **Public Source Repo:** https://github.com/wangguo885/velabio  
> **Honesty Note (`P6`):** All ARR/revenue figures below are modeled commercial targets — current realized revenue is **$0.00** until Stripe live keys are connected and real customer settlements occur.

---

## 1. Why This Model Hits $1M ARR Faster Than Mass-Market Health Apps

Using RevenueCat Health & Fitness benchmarks (2.9% median D35 download-to-paid, 6.2% top quartile, 68% annual revenue share) and competitor anchors (Function Health $365/yr US-only, InsideTracker $489/yr):

| Metric | $19.99/yr iOS Utility | **VelaBio Hybrid Web + B2B** |
| --- | --- | --- |
| Net revenue / annual sub (after platform fees) | ~$16.50 | **~$76.40 (B2C)** / **~$2,328 (Clinic)** |
| Subs needed for $1M ARR (single stream) | ~60,606 | **13,088 B2C** (or **10,000 B2C + 100 Clinics**) |
| Gross margin (software only, zero lab COGS) | ~82% | **~96–97%** |
| Distribution lock-in | App Store 30% + install friction | **Open Web, 10 SEO guides, OG virality, PWA** |

### Target $1,025,600 Combined Annual Run-Rate Mix
1. **B2C Pro Annual ($79/yr, ~$76.40 net after Stripe 2.9% + $0.30):** 10,000 active subscribers → **$764,000 / yr**
2. **B2B Longevity Clinics & Executive Wellness ($2,400/yr, ~$2,328 net):** 100 clinics (50 patient seats/clinic) → **$232,800 / yr**
3. **Founding Lifetime ($149 one-time, capped at 200 seats):** 200 early buyers → **$28,800** launch bridge capital (reinvested into high-ROI short-form UGC & SEO backlinks)

---

## 2. Three Steps to Flip On Live USD Settlement (Stripe)

Your backend `POST /api/checkout` is **already built and live** at `https://velabio.vercel.app/api/checkout`. It detects Stripe env vars automatically:

1. **Create two products in Stripe Dashboard** (`https://dashboard.stripe.com/products`):
   - **VelaBio Pro Annual**: `$79.00 USD / year` recurring (optional 7-day trial handled in API) → copy Price ID (`price_...`)
   - **VelaBio Founding Lifetime**: `$149.00 USD` one-time → copy Price ID (`price_...`)
2. **Add env vars in Vercel** (`https://vercel.com/guo-75b6/velabio/settings/environment-variables`):
   - `STRIPE_SECRET_KEY` = `sk_live_...`
   - `STRIPE_PRICE_ID_ANNUAL` = `price_...`
   - `STRIPE_PRICE_ID_LIFETIME` = `price_...`
   - *(Optional)* `LEAD_WEBHOOK_URL` = your Slack/Discord/Zapier webhook URL for instant B2B clinic alerts
3. **Redeploy once** (`vercel --prod --yes` or Redeploy button in Vercel). Confirm live status:
   - Open `https://velabio.vercel.app/api/health` → confirm `"stripeConfigured": true`.

---

## 3. 90-Day Acquisition Engine

### Days 1–14: Ignition (Zero-Cost Organic Spikes)
- **Global:** Post on **Product Hunt**, **Show HN**, **r/longevity**, **r/Biohackers**, **r/PeterAttia**, and **X/Twitter** (exact copy in `02-GLOBAL-LAUNCH-COPY.md`).
- **China:** Publish the **4-slide Xiaohongshu carousel** (`launch/media/xhs-slides/`) and **18s 9:16 promo MP4** (`launch/media/velabio-promo-vertical-1080x1920.mp4`) to 抖音 / 视频号 / 小红书 / 知乎 / 即刻 (exact copy in `03-CHINA-LAUNCH-COPY.md`).
- **Goal:** First 5,000–20,000 visitors, validate CVR from Calculator → Share Scorecard → `/pricing`.

### Days 15–45: Compounding SEO + Scorecard Viral Loop
- Submit `https://velabio.vercel.app/sitemap.xml` to **Google Search Console** and **Bing Webmaster Tools**.
- Target high-intent queries across our 10 live static guides (`/biomarkers/phenoage`, `/tyg-index`, `/apob`, `/egfr-ckd-epi-2021`, `/remnant-cholesterol`, `/fib-4`, `/hs-crp`, `/rdw`, `/nlr-ratio`, `/fasting-glucose-hba1c`).
- Track the **K-factor loop**: User pastes labs → sees "Hidden Aging Gap" → exports **zero-PII Canvas PNG / `/share` link** → friends click OG card → calculate their own age.

### Days 46–90: High-Ticket B2B Clinic Engine ($2,400/yr)
- Reach out to 100 independent preventive medicine clinics, functional doctors, executive health coaches, and longevity physicians (`04-B2B-CLINIC-OUTREACH.md`).
- Offer a **14-day zero-risk clinic pilot** with white-label printable PDF clinician briefs.
- Just **10 clinics/month** adds **$24,000 ARR/month** — dramatically compressing time to $1M ARR.

---

## 4. Weekly KPI Dashboard (North Star)
- **Weekly Unique Lab Calculations** (free top-of-funnel demand)
- **Share Scorecard Export Rate** (target ≥ 12% of completed calculations)
- **D35 Free-to-Paid Conversion** (target ≥ 2.9% median, stretch 6.2% top quartile)
- **Clinic Pilot Calls Booked / mo** (target ≥ 15/mo → 3–5 closes/mo)
- **Guardrail:** Refund rate `< 3%`, 0 raw-lab uploads (`P2`), 0 runtime errors (`G2`).
