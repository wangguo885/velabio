import nodemailer from 'nodemailer';

export interface OwnerNotificationEvent {
  type: 'inquiry' | 'pay_confirm' | 'stripe_paid' | 'stripe_event';
  referenceId: string;
  title: string;
  tier?: string;
  contact?: string;
  orgName?: string;
  amountLabel?: string;
  payMethod?: string;
  orderTail?: string;
  notes?: string;
  issueCommand?: string;
}

const DEFAULT_EMAIL = '13637632824@163.com';

function cleanEnv(val: string | undefined): string {
  if (!val) return '';
  return val.trim().replace(/^['"]+|['"]+$/g, '');
}

export function getNotificationConfigStatus() {
  const targetEmail = cleanEnv(process.env.NOTIFY_EMAIL) || DEFAULT_EMAIL;
  const wecomUrl = cleanEnv(process.env.WECOM_WEBHOOK_URL);
  const wecomConfigured = wecomUrl.startsWith('https://');
  const resendConfigured = Boolean(cleanEnv(process.env.RESEND_API_KEY));
  const smtpConfigured = Boolean(cleanEnv(process.env.SMTP_PASS));
  const emailConfigured = resendConfigured || smtpConfigured;
  const emailTransport = resendConfigured ? 'resend' : smtpConfigured ? 'smtp_163' : 'none';

  return {
    targetEmail,
    wecomConfigured,
    emailConfigured,
    emailTransport,
    genericWebhookConfigured: cleanEnv(process.env.LEAD_WEBHOOK_URL).startsWith('https://'),
  };
}

function buildPlainTextLines(ev: OwnerNotificationEvent): string[] {
  const ts = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false });
  const lines = [
    `【岁衡 · VelaBio】${ev.title}`,
    `编号：${ev.referenceId}`,
    `时间：${ts} (北京时间)`,
  ];
  if (ev.tier) lines.push(`方案：${ev.tier}`);
  if (ev.amountLabel) lines.push(`金额：${ev.amountLabel}`);
  if (ev.payMethod) lines.push(`渠道：${ev.payMethod}`);
  if (ev.orderTail) lines.push(`单号尾号：${ev.orderTail}`);
  if (ev.contact) lines.push(`联系方式：${ev.contact}`);
  if (ev.orgName) lines.push(`机构/诊所：${ev.orgName}`);
  if (ev.notes) lines.push(`备注：${ev.notes}`);
  if (ev.issueCommand) {
    lines.push('', `一键签发激活码命令：`, ev.issueCommand);
  }
  return lines;
}

interface WeComSendResult {
  ok: boolean;
  status: number;
  errcode: number | null;
  errmsg: string | null;
}

async function sendWeCom(ev: OwnerNotificationEvent): Promise<WeComSendResult> {
  const url = cleanEnv(process.env.WECOM_WEBHOOK_URL);
  if (!url || !url.startsWith('https://')) {
    return { ok: false, status: 0, errcode: null, errmsg: 'not_configured' };
  }

  // Universal plain text format renders cleanly in both 企业微信 and 微信 clients
  const content = buildPlainTextLines(ev).join('\n');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      msgtype: 'text',
      text: { content },
    }),
  });

  // WeCom returns HTTP 200 even on errors; MUST inspect JSON errcode === 0
  const data = (await res.json().catch(() => ({}))) as { errcode?: unknown; errmsg?: unknown };
  const errcode = typeof data.errcode === 'number' ? data.errcode : null;
  const errmsg = typeof data.errmsg === 'string' ? data.errmsg.slice(0, 120) : null;

  return {
    ok: res.ok && errcode === 0,
    status: res.status,
    errcode,
    errmsg,
  };
}

async function sendEmail(ev: OwnerNotificationEvent): Promise<{ ok: boolean; transport: string }> {
  const to = cleanEnv(process.env.NOTIFY_EMAIL) || DEFAULT_EMAIL;
  const subject = `[岁衡 VelaBio] ${ev.title} (${ev.referenceId})`;
  const text = buildPlainTextLines(ev).join('\n');

  const resendKey = cleanEnv(process.env.RESEND_API_KEY);
  if (resendKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: cleanEnv(process.env.RESEND_FROM) || 'VelaBio <onboarding@resend.dev>',
        to: [to],
        subject,
        text,
      }),
    });
    return { ok: res.ok, transport: 'resend' };
  }

  const smtpPass = cleanEnv(process.env.SMTP_PASS);
  if (smtpPass) {
    const user = cleanEnv(process.env.SMTP_USER) || DEFAULT_EMAIL;
    const host = cleanEnv(process.env.SMTP_HOST) || 'smtp.163.com';
    const port = Number(cleanEnv(process.env.SMTP_PORT) || 465);
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass: smtpPass },
    });
    await transporter.sendMail({
      from: `"岁衡 · VelaBio" <${user}>`,
      to,
      subject,
      text,
    });
    return { ok: true, transport: 'smtp_163' };
  }

  return { ok: false, transport: 'none' };
}

async function sendGenericWebhook(ev: OwnerNotificationEvent): Promise<boolean> {
  const url = cleanEnv(process.env.LEAD_WEBHOOK_URL);
  if (!url || !url.startsWith('https://')) return false;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: `[VelaBio] ${ev.title} | ${ev.referenceId} | ${ev.contact ?? ''}`, ...ev }),
  });
  return res.ok;
}

export async function notifyOwner(ev: OwnerNotificationEvent) {
  const [wecom, email, webhook] = await Promise.allSettled([
    sendWeCom(ev),
    sendEmail(ev),
    sendGenericWebhook(ev),
  ]);

  const wecomRes: WeComSendResult =
    wecom.status === 'fulfilled'
      ? wecom.value
      : {
          ok: false,
          status: 0,
          errcode: null,
          errmsg: wecom.reason instanceof Error ? wecom.reason.message.slice(0, 120) : 'fetch_error',
        };

  const result = {
    wecomSent: wecomRes.ok,
    wecomErrcode: wecomRes.errcode,
    wecomErrmsg: wecomRes.errmsg,
    emailSent: email.status === 'fulfilled' && email.value.ok,
    emailTransport: email.status === 'fulfilled' ? email.value.transport : 'error',
    webhookSent: webhook.status === 'fulfilled' && webhook.value,
  };

  // Safe structured business event log (never contains webhook secrets or blood biomarker data)
  console.log(
    '[velabio:notify]',
    JSON.stringify({
      type: ev.type,
      referenceId: ev.referenceId,
      tier: ev.tier,
      ...result,
    })
  );

  return result;
}
