import { NextResponse } from "next/server";
import { contactFormSchema } from "@/lib/validators/requests";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { sendTransactionalEmail } from "@/lib/email/resend";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] || character);
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = await checkRateLimit(`contact:${ip}`, 5, 3600);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many messages sent. Please try again later." }, { status: 429 });
  }

  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 }); }

  const parsed = contactFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please complete all required fields.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const toEmail = process.env.SUPPORT_EMAIL;
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL || !toEmail) {
    return NextResponse.json({ error: "Email delivery is not configured yet. Please try again later." }, { status: 503 });
  }

  const result = await sendTransactionalEmail({
    to: toEmail,
    replyTo: parsed.data.email,
    subject: `[FetchFlow Contact] ${parsed.data.name}`,
    html: `<p><strong>Name:</strong> ${escapeHtml(parsed.data.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(parsed.data.email)}</p>
      <p><strong>Company:</strong> ${escapeHtml(parsed.data.company || "—")}</p>
      <p><strong>Message:</strong></p><p>${escapeHtml(parsed.data.message).replace(/\\n/g, "<br>")}</p>`,
  });

  if (!result.sent) {
    return NextResponse.json({ error: result.reason || "Could not send message." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
