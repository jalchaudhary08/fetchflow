import { Resend } from "resend";

export interface EmailSendResult {
  sent: boolean;
  messageId?: string;
  reason?: string;
}

function getResend(): { client: Resend; from: string } | null {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return null;
  return { client: new Resend(apiKey), from };
}

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<EmailSendResult> {
  const resend = getResend();
  if (!resend) {
    return {
      sent: false,
      reason: "Resend is not configured (RESEND_API_KEY or RESEND_FROM_EMAIL missing).",
    };
  }

  try {
    const { data, error } = await resend.client.emails.send({
      from: resend.from,
      to: params.to,
      subject: params.subject,
      ...(params.replyTo ? { replyTo: params.replyTo } : {}),
      html: params.html,
    });

    if (error) {
      return { sent: false, reason: error.message };
    }
    return { sent: true, messageId: data?.id };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "Unknown email delivery error",
    };
  }
}

export function buildMagicLinkEmailHtml(params: {
  workspaceName: string;
  clientName: string;
  requestTitle: string;
  portalUrl: string;
  dueDate?: string | null;
}): string {
  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;">
      <h2 style="margin:0 0 12px;font-size:20px;">Document Request from ${escapeHtml(params.workspaceName)}</h2>
      <p style="margin:0 0 12px;line-height:1.6;">Hi ${escapeHtml(params.clientName)},</p>
      <p style="margin:0 0 16px;line-height:1.6;">Please upload the requested documents for <strong>${escapeHtml(params.requestTitle)}</strong>${params.dueDate ? ` by <strong>${escapeHtml(params.dueDate)}</strong>` : ""}. No login or password is required.</p>
      <p style="margin:24px 0;">
        <a href="${encodeURI(params.portalUrl)}" style="background:#4338ca;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;display:inline-block;">Open Secure Upload Portal</a>
      </p>
      <p style="font-size:12px;color:#64748b;">Powered by FetchFlow. This link is private and expires automatically.</p>
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}