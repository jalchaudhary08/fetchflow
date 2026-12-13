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

  const { data: currentItem, error: currentItemError } = await supabase
    .from("request_items")
    .select("id, status")
    .eq("id", parsed.data.itemId)
    .eq("request_id", requestId)
    .eq("workspace_id", ctx.workspace.id)
    .maybeSingle();

  if (currentItemError || !currentItem) {
    return NextResponse.json({ error: "Checklist item not found." }, { status: 404 });
  }
  if (currentItem.status !== "uploaded") {
    return NextResponse.json({ error: "Only uploaded documents can be reviewed. Wait for the client to upload a file." }, { status: 409 });
  }

  const { data: itemRow, error: itemErr } = await supabase
    .from("request_items")
    .update({
      status: parsed.data.decision,
      rejection_reason: parsed.data.reason || null,
    })
    .eq("id", parsed.data.itemId)
    .eq("request_id", requestId)
    .eq("workspace_id", ctx.workspace.id)
    .select("id, title, status")
    .single();

  if (itemErr || !itemRow) {
    return NextResponse.json({ error: "Checklist item not found." }, { status: 404 });
  }

  const { data: allItems, error: allItemsError } = await supabase
    .from("request_items")
    .select("is_required, status")
    .eq("request_id", requestId)
    .eq("workspace_id", ctx.workspace.id);

  if (allItemsError || !allItems?.length) {
    console.error("[requests/review] Failed to load checklist state:", allItemsError?.message || "No checklist items found.");
    return NextResponse.json({ error: "Could not determine the request status. Please refresh and retry." }, { status: 500 });
  }

  let nextRequestStatus = "in_review";
  if (allItems.length > 0) {
    const requiredItems = allItems.filter((i) => i.is_required);
    const allRequiredApproved =
      requiredItems.length > 0 && requiredItems.every((i) => i.status === "approved");
    if (allRequiredApproved) {
      nextRequestStatus = "completed";
    } else if (
      allItems.some((i) => i.status === "rejected" || i.status === "correction_requested")
    ) {
      nextRequestStatus = "pending";
    }
  }

  const { error: requestStatusError } = await supabase
    .from("requests")
    .update({ status: nextRequestStatus })
    .eq("id", requestId)
    .eq("workspace_id", ctx.workspace.id);

  if (requestStatusError) {
    console.error("[requests/review] Failed to update request status:", requestStatusError.message);
    return NextResponse.json({ error: "The item was reviewed, but the request status could not be updated. Please refresh the request." }, { status: 500 });
  }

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
