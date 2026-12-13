import { NextResponse } from "next/server";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { generateMagicToken } from "@/lib/security/tokens";
import { getPublicEnv } from "@/lib/env";
import { buildMagicLinkEmailHtml, sendTransactionalEmail } from "@/lib/email/resend";
import { recordAuditLog } from "@/lib/audit/logger";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  const admin = createAdminSupabaseClient();
  if (!supabase || !admin) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { id: requestId } = await context.params;

  const { data: reqRow, error } = await supabase
    .from("requests")
    .select("id, status, reminders_sent_count, client_email, title, reminder_interval_hours, client_name, due_date")
    .eq("id", requestId)
    .eq("workspace_id", ctx.workspace.id)
    .single();

  if (error || !reqRow) {
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  }

  if (reqRow.status === "completed" || reqRow.status === "revoked") {
    return NextResponse.json(
      { error: `Cannot send reminder for a ${reqRow.status} request.` },
      { status: 400 }
    );
  }

  if ((reqRow.reminders_sent_count || 0) >= ctx.workspace.max_reminders_per_request) {
    return NextResponse.json({ error: "The reminder limit for this request has been reached." }, { status: 429 });
  }

  if (!ctx.workspace.email_notifications_enabled) {
    return NextResponse.json({ error: "Email notifications are disabled for this workspace." }, { status: 409 });
  }

  // Rotate magic-link token on manual reminder so a fresh usable link is delivered
  const { rawToken, tokenHash } = generateMagicToken();
  const nextExpiry = new Date(
    Date.now() + ctx.workspace.default_link_expiry_days * 24 * 60 * 60 * 1000
  ).toISOString();
  const nextReminderAt = new Date(
    Date.now() + reqRow.reminder_interval_hours * 60 * 60 * 1000
  ).toISOString();

  const { error: updateError } = await admin
    .from("requests")
    .update({
      token_hash: tokenHash,
      expires_at: nextExpiry,
      reminders_sent_count: (reqRow.reminders_sent_count || 0) + 1,
      last_reminded_at: new Date().toISOString(),
      next_reminder_at: nextReminderAt,
    })
    .eq("id", requestId)
    .eq("workspace_id", ctx.workspace.id);

  if (updateError) {
    return NextResponse.json({ error: "Could not rotate the secure portal link. No reminder was sent." }, { status: 500 });
  }

  const portalUrl = `${getPublicEnv().NEXT_PUBLIC_APP_URL}/portal/${rawToken}`;

  const emailResult = await sendTransactionalEmail({
    to: reqRow.client_email,
    subject: `Reminder: Documents needed for ${reqRow.title}`,
    html: buildMagicLinkEmailHtml({
      workspaceName: ctx.workspace.name,
      clientName: reqRow.client_name,
      requestTitle: reqRow.title,
      portalUrl,
      dueDate: reqRow.due_date,
    }),
  });

  await admin.from("reminder_logs").insert({
    workspace_id: ctx.workspace.id,
    request_id: requestId,
    channel: "email",
    recipient: reqRow.client_email,
    status: emailResult.sent ? "sent" : "skipped",
    provider_message_id: emailResult.messageId ?? null,
    error_message: emailResult.reason ?? null,
  });

  await recordAuditLog({
    workspaceId: ctx.workspace.id,
    requestId,
    actorType: "user",
    actorId: ctx.user.id,
    action: "manual_reminder_triggered",
    metadata: { emailSent: emailResult.sent },
  });

  return NextResponse.json({
    portalUrl,
    emailSent: emailResult.sent,
    emailReason: emailResult.reason ?? null,
  });
}
