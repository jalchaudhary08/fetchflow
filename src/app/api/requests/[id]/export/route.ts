import { NextResponse } from "next/server";
import JSZip from "jszip";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fetchObjectBuffer } from "@/lib/storage/r2";
import { recordAuditLog } from "@/lib/audit/logger";
import { slugify } from "@/lib/utils";

export async function GET(
  _request: Request,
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

  const { data: reqRow } = await supabase
    .from("requests")
    .select("id, client_name, title")
    .eq("id", requestId)
    .eq("workspace_id", ctx.workspace.id)
    .single();

  if (!reqRow) {
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  }

  const { data: docs } = await supabase
    .from("documents")
    .select("id, storage_key, renamed_filename, original_filename")
    .eq("request_id", requestId)
    .eq("workspace_id", ctx.workspace.id);

  if (!docs || docs.length === 0) {
    return NextResponse.json(
      { error: "No uploaded documents found to export." },
      { status: 400 }
    );
  }

  const zip = new JSZip();
  let addedFiles = 0;

  for (const doc of docs) {
    const buffer = await fetchObjectBuffer(doc.storage_key);
    if (buffer) {
      zip.file(doc.renamed_filename || doc.original_filename, buffer);
      addedFiles += 1;
    }
  }

  if (addedFiles === 0) {
    return NextResponse.json(
      {
        error:
          "Could not fetch files from Cloudflare R2. Verify R2 credentials are configured.",
      },
      { status: 503 }
    );
  }

  const archiveBuffer = await zip.generateAsync({ type: "nodebuffer" });
  const filename = `${slugify(reqRow.client_name)}-${slugify(reqRow.title)}-documents.zip`;

  await recordAuditLog({
    workspaceId: ctx.workspace.id,
    requestId,
    actorType: "user",
    actorId: ctx.user.id,
    action: "request_zip_exported",
    metadata: { fileCount: addedFiles },
  });

  return new NextResponse(new Uint8Array(archiveBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
