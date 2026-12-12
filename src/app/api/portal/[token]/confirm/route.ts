import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hashToken, isTokenUsable } from "@/lib/security/tokens";
import { validateMagicBytes, validateUploadMetadata } from "@/lib/security/file-validation";
import { fetchObjectBuffer } from "@/lib/storage/r2";
import { recordAuditLog } from "@/lib/audit/logger";
import { checkRateLimit } from "@/lib/security/rate-limit";

const confirmSchema = z.object({
  requestItemId: z.string().uuid(),
  storageKey: z.string().min(10).max(400),
  originalFilename: z.string().min(1).max(200),
  renamedFilename: z.string().min(1).max(200),
  mimeType: z.string().min(3).max(100),
  sizeBytes: z.number().int().positive(),
  clientNote: z.string().trim().max(500).optional().or(z.literal("")),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const ipForLimit = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rateLimit = await checkRateLimit(`portal-confirm:${ipForLimit}`, 20, 60);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Too many confirmation attempts. Please wait a minute." }, { status: 429 });
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { token } = await context.params;
  const tokenHash = hashToken(token);

  const { data: reqRow } = await admin
    .from("requests")
    .select("id, workspace_id, status, expires_at, single_use, used_at")
    .eq("token_hash", tokenHash)
    .single();

  if (!reqRow) {
    return NextResponse.json({ error: "Invalid portal link." }, { status: 404 });
  }

  const usability = isTokenUsable({
    status: reqRow.status,
    expiresAt: reqRow.expires_at,
    singleUse: reqRow.single_use,
    usedAt: reqRow.used_at,
  });

  if (!usability.valid) {
    return NextResponse.json({ error: usability.reason }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = confirmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const expectedPrefix = `workspaces/${reqRow.workspace_id}/requests/${reqRow.id}/${parsed.data.requestItemId}/`;
  if (!parsed.data.storageKey.startsWith(expectedPrefix)) {
    return NextResponse.json({ error: "Invalid storage key scope." }, { status: 403 });
  }

  const metaCheck = validateUploadMetadata({
    filename: parsed.data.originalFilename,
    mimeType: parsed.data.mimeType,
    sizeBytes: parsed.data.sizeBytes,
  });
  if (!metaCheck.ok) {
    return NextResponse.json({ error: metaCheck.error }, { status: 400 });
  }

  const { data: itemRow } = await admin
    .from("request_items")
    .select("id, status")
    .eq("id", parsed.data.requestItemId)
    .eq("request_id", reqRow.id)
    .eq("workspace_id", reqRow.workspace_id)
    .single();
  if (!itemRow) {
    return NextResponse.json({ error: "Checklist item not found." }, { status: 404 });
  }
  if (itemRow.status === "approved") {
    return NextResponse.json({ error: "This checklist item has already been approved." }, { status: 409 });
  }

  const objectBuffer = await fetchObjectBuffer(parsed.data.storageKey);
  if (!objectBuffer) {
    return NextResponse.json(
      { error: "Uploaded file could not be verified in private storage." },
      { status: 400 }
    );
  }

  if (objectBuffer.length !== parsed.data.sizeBytes) {
    return NextResponse.json({ error: "Uploaded file size does not match the declared size." }, { status: 400 });
  }

  const magicValid = validateMagicBytes(
    objectBuffer.subarray(0, 16),
    parsed.data.mimeType
  );
  if (!magicValid) {
    return NextResponse.json(
      { error: "File signature does not match declared file type." },
      { status: 400 }
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;

  const { data: docRow, error: docErr } = await admin
    .from("documents")
    .insert({
      workspace_id: reqRow.workspace_id,
      request_id: reqRow.id,
      request_item_id: parsed.data.requestItemId,
      storage_key: parsed.data.storageKey,
      original_filename: parsed.data.originalFilename,
      renamed_filename: parsed.data.renamedFilename,
      mime_type: parsed.data.mimeType,
      size_bytes: parsed.data.sizeBytes,
      uploaded_by_ip: ip,
    })
    .select("*")
    .single();

  if (docErr || !docRow) {
    return NextResponse.json(
      { error: docErr?.message || "Failed to record document metadata." },
      { status: 500 }
    );
  }

  await admin
    .from("request_items")
    .update({
      status: "uploaded",
      rejection_reason: null,
      client_note: parsed.data.clientNote || null,
    })
    .eq("id", parsed.data.requestItemId)
    .eq("request_id", reqRow.id);

  await admin
    .from("requests")
    .update({
      status: "in_review",
      used_at: reqRow.single_use ? new Date().toISOString() : reqRow.used_at,
    })
    .eq("id", reqRow.id);

  await recordAuditLog({
    workspaceId: reqRow.workspace_id,
    requestId: reqRow.id,
    actorType: "client",
    actorId: null,
    action: "client_document_uploaded",
    metadata: {
      documentId: docRow.id,
      itemId: parsed.data.requestItemId,
      renamedFilename: parsed.data.renamedFilename,
    },
    ipAddress: ip,
  });

  return NextResponse.json({ document: docRow }, { status: 201 });
}
