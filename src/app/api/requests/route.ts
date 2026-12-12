import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";
import { createRequestSchema } from "@/lib/validators/requests";
import { generateMagicToken } from "@/lib/security/tokens";
import { getPlanSpec } from "@/lib/billing/plans";
import { buildMagicLinkEmailHtml, sendTransactionalEmail } from "@/lib/email/resend";
import { recordAuditLog } from "@/lib/audit/logger";
import { getPublicEnv } from "@/lib/env";

export async function GET() {
  const ctx = await getActiveWorkspaceContext();
  const supabase = await createServerSupabaseClient();
  if (!ctx || !supabase) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase
    .from("requests")
    .select("id,title,client_name,client_email,status,due_date,created_at")
    .eq("workspace_id", ctx.workspace.id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return NextResponse.json({ error: "Could not load requests." }, { status: 500 });
  return NextResponse.json({ requests: data || [] });
}

export async function POST(request: Request) {
  const ctx = await getActiveWorkspaceContext();
  const supabase = await createServerSupabaseClient();
  if (!ctx || !supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 }); }

  const parsed = createRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const planSpec = getPlanSpec(ctx.workspace.plan);
  const { count } = await supabase.from("requests").select("id", { count: "exact", head: true })
    .eq("workspace_id", ctx.workspace.id).in("status", ["pending", "in_review"]);
  if ((count ?? 0) >= planSpec.maxActiveRequests) {
    return NextResponse.json({ error: `Active request limit (${planSpec.maxActiveRequests}) reached for your ${planSpec.name} plan. Upgrade in Billing to create more.` }, { status: 403 });
  }

  const { rawToken, tokenHash } = generateMagicToken();
  const expiresAt = new Date(Date.now() + ctx.workspace.default_link_expiry_days * 86400000).toISOString();
  const nextReminderAt = new Date(Date.now() + parsed.data.reminderIntervalHours * 3600000).toISOString();
  const { data: createdReq, error: reqError } = await supabase.from("requests").insert({
    workspace_id: ctx.workspace.id, created_by: ctx.user.id,
    client_name: parsed.data.clientName, client_email: parsed.data.clientEmail,
    client_phone: parsed.data.clientPhone || null, title: parsed.data.title,
    notes: parsed.data.notes || null, token_hash: tokenHash, expires_at: expiresAt,
    single_use: parsed.data.singleUse, due_date: parsed.data.dueDate || null,
    reminder_interval_hours: parsed.data.reminderIntervalHours, next_reminder_at: nextReminderAt,
  }).select("*").single();
  if (reqError || !createdReq) return NextResponse.json({ error: reqError?.message || "Failed to create request." }, { status: 500 });

  const itemRows = parsed.data.items.map((item, idx) => ({
    request_id: createdReq.id, workspace_id: ctx.workspace.id, title: item.title,
    instructions: item.instructions || null, is_required: item.isRequired, sort_order: idx,
  }));
  const { error: itemsError } = await supabase.from("request_items").insert(itemRows);
  if (itemsError) {
    // Compensate for the first insert so a failed checklist never leaves an unusable request behind.
    await supabase.from("requests").delete().eq("id", createdReq.id).eq("workspace_id", ctx.workspace.id);
    return NextResponse.json({ error: "Checklist items could not be saved. The incomplete request was rolled back; please try again." }, { status: 500 });
  }

  const portalUrl = `${getPublicEnv().NEXT_PUBLIC_APP_URL}/portal/${rawToken}`;
  let emailStatus: { sent: boolean; reason?: string } = { sent: false, reason: "Email notifications disabled for workspace." };
  if (ctx.workspace.email_notifications_enabled) {
    emailStatus = await sendTransactionalEmail({
      to: parsed.data.clientEmail,
      subject: `${ctx.workspace.name}: Documents requested for ${parsed.data.title}`,
      html: buildMagicLinkEmailHtml({ workspaceName: ctx.workspace.name, clientName: parsed.data.clientName, requestTitle: parsed.data.title, portalUrl, dueDate: parsed.data.dueDate || null }),
    });
  }
  await recordAuditLog({
    workspaceId: ctx.workspace.id, requestId: createdReq.id, actorType: "user", actorId: ctx.user.id,
    action: "request.created", metadata: { title: parsed.data.title, clientEmail: parsed.data.clientEmail, itemCount: itemRows.length, emailSent: emailStatus.sent },
  });
  return NextResponse.json({ ok: true, requestId: createdReq.id, portalUrl, emailStatus });
}
