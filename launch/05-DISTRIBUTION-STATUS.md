# Distribution & Launch Status Ledger

> Updated: 2027-01-02 (`P6` Truthful Cash Accounting)

## Shipped & Live Today (Verified)
- **Production Web App (Vercel):** `https://velabio.vercel.app` (HTTP 200 public, no login gate)
- **Public GitHub Showcase Repo:** `https://github.com/wangguo885/velabio`
- **SEO Hub:** 10 static `/biomarkers/[slug]` pages + `/biomarkers` + `/sitemap.xml` (13 URLs) + `/robots.txt` + PWA `manifest.webmanifest`
- **Dynamic OG Preview Engine:** `https://velabio.vercel.app/api/og` (HTTP 200 `image/png`)
- **Privacy-Safe Scorecard Sharing:** `https://velabio.vercel.app/share?...` + client-side Canvas PNG exporter (1080×1350 & 1200×630)
- **Ready-to-Post Media Assets (`launch/media/`):**
  - 4 Xiaohongshu/IG carousel slides (`xhs-slides/slide-01-cover.png` ～ `slide-04-cta.png`)
  - Product Hunt gallery banner (`producthunt-gallery-1280x800.png`)
  - Static OG card (`og-card-1200x630.png`)
  - 18-second 1080×1920 30fps H.264 promo video (`velabio-promo-vertical-1080x1920.mp4`)
- **Commercial APIs:** `/api/health`, `/api/checkout` (Stripe-ready), `/api/inquiry` (webhook-ready)
- **Current Realized Cash Revenue (`P6`):** **$0.00 USD** (Stripe keys not yet attached)

## Requires Owner Credentials / Personal Login (Cannot Be Bypassed Autonomously)
1. **Live USD Payment Settlement:** Create Stripe products ($79/yr Pro, $149 Lifetime) and paste `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID_ANNUAL`, `STRIPE_PRICE_ID_LIFETIME` into Vercel environment variables (see `01-1M-ARR-GROWTH-PLAYBOOK.md`).
2. **Vercel 2FA Setup:** Recommended by Vercel CLI — owner can enable at `https://vercel.com/account/settings/authentication?setup=authenticator`.
3. **Personal Social Account Posts:** Upload the generated slides/MP4 and copy-paste the ready launch threads to Product Hunt, Hacker News, Reddit, X, 小红书, 抖音/视频号, and 知乎 using your own logged-in accounts.
4. **Search Console Submission:** Submit `https://velabio.vercel.app/sitemap.xml` inside Google Search Console / Bing Webmaster Tools.
5. **B2B Clinic Lead Webhook (optional):** Set `LEAD_WEBHOOK_URL` in Vercel to route `/api/inquiry` notifications directly to Slack/Discord/email.
