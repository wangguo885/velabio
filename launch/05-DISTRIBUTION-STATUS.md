# Distribution & Launch Status Ledger (v1.1)

> Updated: 2027-01-02 (`P6` Truthful Cash Accounting)

## Shipped & Live Today (v1.1 Verified)
- **Production Web App (Vercel):** `https://velabio.vercel.app` (HTTP 200 public, auto-detects browser language EN/中文 & SI/US)
- **Public GitHub Repo (with Homepage linked):** `https://github.com/wangguo885/velabio`
- **All 9 Audited Vulnerabilities Fixed:**
  1. Dual-channel real-time lead & payment notifications (`13637632824@163.com` via 163 SMTP/Resend + 企业微信机器人 Webhook)
  2. Full payment & signed license loop (`VB1...` HMAC-SHA256 keys, `/api/checkout`, `/api/checkout/verify`, `/api/webhook/stripe`, `/api/portal`, `/api/pay-confirm`, `/api/license/*`, plus Free vs Pro entitlement split)
  3. 3 mandatory bilingual legal pages (`/legal/privacy`, `/legal/terms`, `/legal/refund`)
  4. Global browser-language auto-detection + EN/中文 toggle across ALL routes (including `/biomarkers` & 10 guide pages)
  5. Strict separation between personal `localStorage` vault and demo personas (zero data overwrite)
  6. Missing core-marker `isEstimated` clinical transparency banner
  7. Hardened parser (`<0.5` CRP, `6,200 /uL` WBC, `245,000 /uL` PLT, `µIU/mL` / `mIU/L` insulin, inline ref ranges) + **100% on-device PDF lab import** (`/pdf.worker.min.mjs`)
  8. Sex-specific Male/Female reference & optimal zones (Creatinine, HDL, ALT, AST)
  9. Cookie-free Vercel Web Analytics + sliding-window API rate limits + honeypot anti-spam + GitHub homepage linked
- **Current Realized Cash Revenue (`P6`):** **¥0.00 / $0.00** (awaiting owner payment & notification credentials below)

## Exact Credentials Needed From You in Vercel (Takes ~5 Minutes Total)
Paste these inside `https://vercel.com/guo-75b6/velabio/settings/environment-variables`, then click **Redeploy**:

1. **企业微信群机器人（新订单/询盘秒弹提醒）：**
   - `WECOM_WEBHOOK_URL` = 企业微信群里添加「群机器人」拿到的 `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=...`
2. **163 邮箱提醒（`13637632824@163.com`）：**
   - 登录 163 邮箱 → 设置 → `POP3/SMTP/IMAP` → 开启 SMTP 服务 → 复制生成的**授权码**（不是登录密码）
   - `SMTP_PASS` = 你的 163 SMTP 授权码（`SMTP_HOST=smtp.163.com`、`SMTP_PORT=465`、`SMTP_USER=13637632824@163.com` 已设默认值）
3. **激活码签名密钥（防伪造 Pro 激活码）：**
   - `LICENSE_SIGNING_SECRET` = 任意 32 位以上随机字符串（本地运行 `npm run issue-key` 签发时使用同一串密钥）
4. **国内人民币收款（任选其一，推荐 A 或 B 立刻开收）：**
   - **方案 A（最省心，适合个人免公司）：** 爱发电 / 面包多 / 小报童建两个商品（`¥128/年`、`¥299 买断`），把链接填到：
     - `NEXT_PUBLIC_CN_PAY_ANNUAL_URL`
     - `NEXT_PUBLIC_CN_PAY_LIFETIME_URL`
   - **方案 B（直接扫码）：** 把你的微信/支付宝收款码图片地址填到：
     - `NEXT_PUBLIC_WECHAT_QR_URL`
     - `NEXT_PUBLIC_ALIPAY_QR_URL`
     （用户付款后填单号后 4 位 → 你企业微信 & 163 邮箱秒收提醒 + 一键发码命令 `npm run issue-key -- ...`）
5. **海外美元收款（可选）：**
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID_ANNUAL`, `STRIPE_PRICE_ID_LIFETIME`
6. **账号安全（建议立刻做）：**
   - 开启 Vercel 两步验证：`https://vercel.com/account/settings/authentication?setup=authenticator`
