import { NextResponse } from "next/server";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { reviewItemSchema } from "@/lib/validators/requests";
import { recordAuditLog } from "@/lib/audit/logger";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { getPublicEnv } from "@/lib/env";

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { id: requestId } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = reviewItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (
    (parsed.data.decision === "rejected" || parsed.data.decision === "correction_requested") &&
    !parsed.data.reason
  ) {
    return NextResponse.json(
      { error: "Please provide a clear reason when rejecting or requesting a correction." },
      { status: 400 }
    );
  }

  const { data: reqRow, error: reqErr } = await supabase
    .from("requests")
    .select("id, client_name, client_email, title, status")
    .eq("id", requestId)
    .eq("workspace_id", ctx.workspace.id)
    .single();

  if (reqErr || !reqRow) {
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  }

  const { data: reviewRows, error: reviewError } = await supabase.rpc("review_request_item", {
    p_request_id: requestId,
    p_workspace_id: ctx.workspace.id,
    p_item_id: parsed.data.itemId,
    p_decision: parsed.data.decision,
    p_reason: parsed.data.reason || null,
  });

  if (reviewError || !reviewRows?.length) {
    const code = reviewError?.code;
    const status = code === "P0002" ? 404 : code === "P0001" ? 409 : code === "22023" ? 400 : 500;
    console.error("[requests/review] Atomic review failed:", reviewError?.message || "No review result returned.");
    return NextResponse.json(
      { error: status === 404 ? "Request or checklist item not found." : status === 409 ? "Only uploaded documents can be reviewed." : status === 400 ? "A valid review decision and reason are required." : "Could not complete the document review. Please try again." },
      { status }
    );
  }

  const reviewResult = reviewRows[0];
  const itemRow = { id: reviewResult.item_id, title: reviewResult.item_title, status: reviewResult.item_status };
  const nextRequestStatus = reviewResult.request_status;

  await recordAuditLog({
    workspaceId: ctx.workspace.id,
    requestId,
    actorType: "user",
    actorId: ctx.user.id,
    action: `item_${parsed.data.decision}`,
    metadata: {
      itemId: itemRow.id,
      itemTitle: itemRow.title,
      reason: parsed.data.reason || null,
      nextRequestStatus,
    },
  });

  if (
    (parsed.data.decision === "rejected" || parsed.data.decision === "correction_requested") &&
    ctx.workspace.email_notifications_enabled
  ) {
    const appUrl = getPublicEnv().NEXT_PUBLIC_APP_URL;
    await sendTransactionalEmail({
      to: reqRow.client_email,
      subject: `Action needed: ${itemRow.title} (${reqRow.title})`,
      html: `<p>Hi ${escapeHtml(reqRow.client_name)},</p><p>Your uploaded document for <strong>${escapeHtml(itemRow.title)}</strong> needs an update:</p><blockquote>${escapeHtml(parsed.data.reason || "Please review and upload the document again.")}</blockquote><p>Please re-upload using the secure portal link previously shared with you from ${escapeHtml(ctx.workspace.name)} (<a href="${escapeHtml(appUrl)}">FetchFlow</a>).</p>`,
    });
  }

  return NextResponse.json({
    item: itemRow,
    requestStatus: nextRequestStatus,
  });
}
