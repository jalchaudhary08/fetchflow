import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "node:crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hashToken, isTokenUsable } from "@/lib/security/tokens";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  buildAutoRenamedFilename,
  validateUploadMetadata,
} from "@/lib/security/file-validation";
import { createPresignedUploadUrl } from "@/lib/storage/r2";

const requestUploadSchema = z.object({
  requestItemId: z.string().uuid(),
  filename: z.string().trim().min(1).max(200),
  mimeType: z.string().trim().min(3).max(100),
  sizeBytes: z.number().int().positive(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = await checkRateLimit(`portal-upload:${ip}`, 30, 60);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many upload requests. Please wait a minute." },
      { status: 429 }
    );
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json({ error: "Server storage not configured." }, { status: 503 });
  }

  const { token } = await context.params;
  const tokenHash = hashToken(token);

  const { data: reqRow } = await admin
    .from("requests")
    .select("id, workspace_id, client_name, status, expires_at, single_use, used_at")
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

  const parsed = requestUploadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const metaCheck = validateUploadMetadata({
    filename: parsed.data.filename,
    mimeType: parsed.data.mimeType,
    sizeBytes: parsed.data.sizeBytes,
  });

  if (!metaCheck.ok) {
    return NextResponse.json({ error: metaCheck.error }, { status: 400 });
  }

  const { data: itemRow } = await admin
    .from("request_items")
    .select("id, title")
    .eq("id", parsed.data.requestItemId)
    .eq("request_id", reqRow.id)
    .single();

  if (!itemRow) {
    return NextResponse.json({ error: "Checklist item not found." }, { status: 404 });
  }

  const renamedFilename = buildAutoRenamedFilename({
    clientName: reqRow.client_name,
    itemTitle: itemRow.title,
    mimeType: parsed.data.mimeType,
  });

  const uniqueSuffix = crypto.randomUUID().slice(0, 8);
  const storageKey = `workspaces/${reqRow.workspace_id}/requests/${reqRow.id}/${itemRow.id}/${uniqueSuffix}-${renamedFilename}`;

  const presigned = await createPresignedUploadUrl({
    storageKey,
    mimeType: parsed.data.mimeType,
    sizeBytes: parsed.data.sizeBytes,
  });

  if (!presigned) {
    return NextResponse.json(
      {
        error:
          "Cloudflare R2 storage is not configured on this server. Configure R2 credentials to enable direct uploads.",
      },
      { status: 503 }
    );
  }

  return NextResponse.json({
    uploadUrl: presigned.url,
    storageKey,
    renamedFilename,
  });
}
