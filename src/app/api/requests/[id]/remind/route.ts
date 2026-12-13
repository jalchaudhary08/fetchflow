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
    return NextResponse.json({ error: `Cannot send reminder for a ${reqRow.status} request.` }, { status: 400 });
  }
  if ((reqRow.reminders_sent_count || 0) >= ctx.workspace.max_reminders_per_request) {
    return NextResponse.json({ error: "The reminder limit for this request has been reached." }, { status: 429 });
  }
  if (!ctx.workspace.email_notifications_enabled) {
    return NextResponse.json({ error: "Email notifications are disabled for this workspace." }, { status: 409 });
  }

  // Read the current hash server-side so the token rotation is compare-and-swap.
  const { data: tokenState, error: tokenReadError } = await admin
    .from("requests")
    .select("token_hash, expires_at, reminders_sent_count, last_reminded_at, next_reminder_at")
    .eq("id", requestId)
    .eq("workspace_id", ctx.workspace.id)
    .single();
  if (tokenReadError || !tokenState?.token_hash) {
    return NextResponse.json({ error: "Could not safely prepare a new portal link." }, { status: 500 });
  }

  const { rawToken, tokenHash } = generateMagicToken();
  const nextExpiry = new Date(
    Date.now() + ctx.workspace.default_link_expiry_days * 24 * 60 * 60 * 1000
  ).toISOString();
  const sentAt = new Date().toISOString();
  const nextReminderAt = new Date(
    Date.now() + reqRow.reminder_interval_hours * 60 * 60 * 1000
  ).toISOString();

  // Rotate first so the emailed token is valid; keep a rollback snapshot until delivery succeeds.
  const { data: rotated, error: rotateError } = await admin
    .from("requests")
    .update({ token_hash: tokenHash, expires_at: nextExpiry })
    .eq("id", requestId)
    .eq("workspace_id", ctx.workspace.id)
    .eq("token_hash", tokenState.token_hash)
    .select("id")
    .maybeSingle();

  if (rotateError || !rotated) {
    return NextResponse.json({ error: "The portal link changed concurrently. Refresh and retry the reminder." }, { status: 409 });
  }

  const portalUrl = `${getPublicEnv().NEXT_PUBLIC_APP_URL}/portal/${rawToken}`;
  let emailResult: Awaited<ReturnType<typeof sendTransactionalEmail>>;
  try {
    emailResult = await sendTransactionalEmail({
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
  } catch (sendError) {
    emailResult = {
      sent: false,
      reason: sendError instanceof Error ? sendError.message : "Email delivery failed.",
    };
  }

  if (!emailResult.sent) {
    const { error: rollbackError } = await admin
      .from("requests")
      .update({
        token_hash: tokenState.token_hash,
        expires_at: tokenState.expires_at,
      })
      .eq("id", requestId)
      .eq("workspace_id", ctx.workspace.id)
      .eq("token_hash", tokenHash);
    if (rollbackError) {
      console.error("[requests/remind] Failed to restore previous portal token:", rollbackError.message);
    }
    const { error: logError } = await admin.from("reminder_logs").insert({
      workspace_id: ctx.workspace.id,
      request_id: requestId,
      channel: "email",
      recipient: reqRow.client_email,
      status: "skipped",
      error_message: emailResult.reason ?? "Email delivery failed.",
    });
    if (logError) console.error("[requests/remind] Failed to write reminder log:", logError.message);
    return NextResponse.json({
      error: rollbackError
        ? "Email failed and the previous portal link could not be restored automatically. Contact support before retrying."
        : "Email could not be sent. The previous portal link was restored and reminder quota was not consumed.",
    }, { status: 502 });
  }

  const { error: countError } = await admin
    .from("requests")
    .update({
      reminders_sent_count: (tokenState.reminders_sent_count || 0) + 1,
      last_reminded_at: sentAt,
      next_reminder_at: nextReminderAt,
    })
    .eq("id", requestId)
    .eq("workspace_id", ctx.workspace.id)
    .eq("token_hash", tokenHash);
  if (countError) {
    console.error("[requests/remind] Email sent but reminder accounting failed:", countError.message);
  }

  const { error: logError } = await admin.from("reminder_logs").insert({
    workspace_id: ctx.workspace.id,
    request_id: requestId,
    channel: "email",
    recipient: reqRow.client_email,
    status: "sent",
    provider_message_id: emailResult.messageId ?? null,
  });
  if (logError) console.error("[requests/remind] Failed to write reminder log:", logError.message);

  await recordAuditLog({
    workspaceId: ctx.workspace.id,
    requestId,
    actorType: "user",
    actorId: ctx.user.id,
    action: "manual_reminder_triggered",
    metadata: { emailSent: true, accountingError: Boolean(countError), logError: Boolean(logError) },
  });

  return NextResponse.json({
    portalUrl,
    emailSent: true,
    accountingWarning: countError || logError
      ? "Email was sent, but reminder accounting or logging needs reconciliation."
      : null,
  }, { status: 200 });
}
