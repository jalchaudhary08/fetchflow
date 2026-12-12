import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hashToken, isTokenUsable } from "@/lib/security/tokens";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { fetchObjectBuffer } from "@/lib/storage/r2";
import { runDocumentPrecheck } from "@/lib/ai/precheck";
import { getPlanSpec } from "@/lib/billing/plans";

const precheckSchema = z.object({
  documentId: z.string().uuid(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = await checkRateLimit(`portal-precheck:${ip}`, 15, 60);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "AI pre-check rate limit exceeded. Please wait a minute." },
      { status: 429 }
    );
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { token } = await context.params;
  const tokenHash = hashToken(token);

  const { data: reqRow } = await admin
    .from("requests")
    .select("id, workspace_id, status, expires_at, single_use, used_at, workspace:workspaces(plan)")
    .eq("token_hash", tokenHash)
    .single();

  if (!reqRow) {
    return NextResponse.json({ error: "Invalid portal link." }, { status: 404 });
  }

  const usability = isTokenUsable({ status: reqRow.status, expiresAt: reqRow.expires_at, singleUse: reqRow.single_use, usedAt: reqRow.used_at });
  if (!usability.valid) {
    return NextResponse.json({ error: usability.reason }, { status: 403 });
  }

  const tokenLimit = await checkRateLimit(`portal-precheck-token:${tokenHash}`, 8, 60);
  if (!tokenLimit.allowed) {
    return NextResponse.json({ error: "Too many AI pre-check attempts for this link. Please wait a minute." }, { status: 429 });
  }

  const workspacePlan = (reqRow.workspace as unknown as { plan?: string } | null)?.plan;
  const planSpec = getPlanSpec(workspacePlan);
  if (!planSpec.aiPrecheckEnabled) {
    return NextResponse.json({
      executed: false,
      status: "not_run",
      detectedType: "Plan Restricted",
      issues: [],
      summary: "AI pre-check is available on Pro and Agency plans.",
      humanReviewRequired: true,
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = precheckSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid documentId." }, { status: 400 });
  }

  const { data: docRow } = await admin
    .from("documents")
    .select("id, storage_key, mime_type, size_bytes, request_item_id")
    .eq("id", parsed.data.documentId)
    .eq("request_id", reqRow.id)
    .single();

  if (!docRow) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  if (docRow.size_bytes > 10 * 1024 * 1024) {
    return NextResponse.json({
      executed: false,
      status: "not_run",
      detectedType: "Large File",
      issues: ["Files over 10 MB skip inline AI pre-check and go straight to human review."],
      summary: "Queued for manual review.",
      humanReviewRequired: true,
    });
  }

  const { data: itemRow } = await admin
    .from("request_items")
    .select("title")
    .eq("id", docRow.request_item_id)
    .single();

  const buffer = await fetchObjectBuffer(docRow.storage_key);
  if (!buffer) {
    return NextResponse.json(
      { error: "Unable to read uploaded file from R2 storage." },
      { status: 503 }
    );
  }

  const result = await runDocumentPrecheck({
    expectedItemTitle: itemRow?.title || "Requested Document",
    mimeType: docRow.mime_type,
    fileBase64: buffer.toString("base64"),
  });

  await admin
    .from("documents")
    .update({
      ai_precheck_status: result.status,
      ai_precheck_summary: result.summary,
      ai_detected_type: result.detectedType,
    })
    .eq("id", docRow.id);

  return NextResponse.json(result);
}
