import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { getPublicEnv } from "@/lib/env";

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function isValidCronSecret(authHeader: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || !authHeader) return false;
  const expected = `Bearer ${secret}`;
  const bufA = Buffer.from(authHeader, "utf8");
  const bufB = Buffer.from(expected, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET(request: Request) {
  if (!isValidCronSecret(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const nowIso = new Date().toISOString();

  // 1. Mark expired requests
  const { error: expiryError } = await admin
    .from("requests")
    .update({ status: "expired" })
    .in("status", ["pending", "in_review"])
    .lt("expires_at", nowIso);

  if (expiryError) {
    console.error("[cron/reminders] Failed to mark expired requests:", expiryError.message);
    return NextResponse.json({ error: "Could not update expired requests." }, { status: 500 });
  }

  // 2. Find due reminders
  const { data: dueRequests, error: dueRequestsError } = await admin
    .from("requests")
    .select(
      "id, workspace_id, client_name, client_email, title, due_date, reminder_interval_hours, reminders_sent_count, workspace:workspaces(name, max_reminders_per_request, email_notifications_enabled)"
    )
    .in("status", ["pending", "in_review"])
    .lte("next_reminder_at", nowIso)
    .limit(50);

  if (dueRequestsError) {
    console.error("[cron/reminders] Failed to fetch due reminders:", dueRequestsError.message);
    return NextResponse.json({ error: "Could not fetch due reminders." }, { status: 500 });
  }

  let sentCount = 0;
  let skippedCount = 0;
  let failedCount = 0;

  for (const reqRow of dueRequests ?? []) {
    const ws = reqRow.workspace as unknown as {
      name: string;
      max_reminders_per_request: number;
      email_notifications_enabled: boolean;
    } | null;

    if (!ws || !ws.email_notifications_enabled) {
      skippedCount += 1;
      continue;
    }

    if (reqRow.reminders_sent_count >= ws.max_reminders_per_request) {
      skippedCount += 1;
      continue;
    }

    const appUrl = getPublicEnv().NEXT_PUBLIC_APP_URL;
    const result = await sendTransactionalEmail({
      to: reqRow.client_email,
      subject: `Gentle reminder: ${reqRow.title} (${ws.name})`,
      html: `<p>Hi ${escapeHtml(reqRow.client_name)},</p><p>This is an automated reminder from <strong>${escapeHtml(ws.name)}</strong> to upload your remaining documents for <strong>${escapeHtml(reqRow.title)}</strong>${reqRow.due_date ? ` (due ${escapeHtml(reqRow.due_date)})` : ""}.</p><p>Use the secure portal link previously emailed to you, or reply to this email if you need a fresh link (<a href="${escapeHtml(appUrl)}">FetchFlow</a>).</p>`,
    });

    const nextReminder = new Date(
      Date.now() + reqRow.reminder_interval_hours * 60 * 60 * 1000
    ).toISOString();

    // Failed delivery is retried after the configured interval, but it must
    // not consume the workspace's reminder quota or update last_reminded_at.
    const requestUpdate = result.sent
      ? {
          reminders_sent_count: reqRow.reminders_sent_count + 1,
          last_reminded_at: nowIso,
          next_reminder_at: nextReminder,
        }
      : { next_reminder_at: nextReminder };

    const { error: updateError } = await admin
      .from("requests")
      .update(requestUpdate)
      .eq("id", reqRow.id);

    if (updateError) {
      console.error("[cron/reminders] Failed to update reminder schedule:", updateError.message);
      failedCount += 1;
    }

    const { error: logError } = await admin.from("reminder_logs").insert({
      workspace_id: reqRow.workspace_id,
      request_id: reqRow.id,
      channel: "email",
      recipient: reqRow.client_email,
      status: result.sent ? "sent" : "failed",
      provider_message_id: result.messageId ?? null,
      error_message: result.reason ?? null,
    });

    if (logError) {
      console.error("[cron/reminders] Failed to write reminder log:", logError.message);
      failedCount += 1;
    }

    if (result.sent && !updateError) sentCount += 1;
    else if (!result.sent) failedCount += 1;
  }

  return NextResponse.json({
    ok: failedCount === 0,
    processed: dueRequests?.length ?? 0,
    sentCount,
    skippedCount,
    failedCount,
  }, { status: failedCount > 0 ? 207 : 200 });
}
