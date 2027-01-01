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

export function getNotificationConfigStatus() {
  const targetEmail = process.env.NOTIFY_EMAIL || DEFAULT_EMAIL;
  const wecomConfigured = Boolean(process.env.WECOM_WEBHOOK_URL?.startsWith('https://'));
  const resendConfigured = Boolean(process.env.RESEND_API_KEY);
  const smtpConfigured = Boolean(process.env.SMTP_PASS);
  const emailConfigured = resendConfigured || smtpConfigured;
  const emailTransport = resendConfigured ? 'resend' : smtpConfigured ? 'smtp_163' : 'none';

  return {
    targetEmail,
    wecomConfigured,
    emailConfigured,
    emailTransport,
    genericWebhookConfigured: Boolean(process.env.LEAD_WEBHOOK_URL?.startsWith('https://')),
  };
}

function buildMarkdownLines(ev: OwnerNotificationEvent): string[] {
  const ts = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false });
  const lines = [
    `### 岁衡 · VelaBio — ${ev.title}`,
    `> **编号：** ${ev.referenceId}`,
    `> **时间：** ${ts} (北京时间)`,
  ];
  if (ev.tier) lines.push(`> **方案：** ${ev.tier}`);
  if (ev.amountLabel) lines.push(`> **金额：** ${ev.amountLabel}`);
  if (ev.payMethod) lines.push(`> **渠道：** ${ev.payMethod}`);
  if (ev.orderTail) lines.push(`> **单号尾号：** ${ev.orderTail}`);
  if (ev.contact) lines.push(`> **联系方式：** ${ev.contact}`);
  if (ev.orgName) lines.push(`> **机构/诊所：** ${ev.orgName}`);
  if (ev.notes) lines.push(`> **备注：** ${ev.notes}`);
  if (ev.issueCommand) {
    lines.push('', `**一键签发激活码命令：**`, `\`${ev.issueCommand}\``);
  }
  return lines;
}

async function sendWeCom(ev: OwnerNotificationEvent): Promise<boolean> {
  const url = process.env.WECOM_WEBHOOK_URL;
  if (!url || !url.startsWith('https://')) return false;

  const content = buildMarkdownLines(ev).join('\n');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      msgtype: 'markdown',
      markdown: { content },
    }),
  });
  return res.ok;
}

async function sendEmail(ev: OwnerNotificationEvent): Promise<{ ok: boolean; transport: string }> {
  const to = process.env.NOTIFY_EMAIL || DEFAULT_EMAIL;
  const subject = `[岁衡 VelaBio] ${ev.title} (${ev.referenceId})`;
  const text = buildMarkdownLines(ev)
    .map((l) => l.replace(/[*`>#]/g, '').trim())
    .join('\n');

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || 'VelaBio <onboarding@resend.dev>',
        to: [to],
        subject,
        text,
      }),
    });
    return { ok: res.ok, transport: 'resend' };
  }

  const smtpPass = process.env.SMTP_PASS;
  if (smtpPass) {
    const user = process.env.SMTP_USER || DEFAULT_EMAIL;
    const host = process.env.SMTP_HOST || 'smtp.163.com';
    const port = Number(process.env.SMTP_PORT || 465);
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
  const url = process.env.LEAD_WEBHOOK_URL;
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

  const result = {
    wecomSent: wecom.status === 'fulfilled' && wecom.value,
    emailSent: email.status === 'fulfilled' && email.value.ok,
    emailTransport: email.status === 'fulfilled' ? email.value.transport : 'error',
    webhookSent: webhook.status === 'fulfilled' && webhook.value,
  };

  // Safe structured business event log (never contains blood biomarker data)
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
