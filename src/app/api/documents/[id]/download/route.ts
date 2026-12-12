import { NextResponse } from "next/server";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createPresignedDownloadUrl } from "@/lib/storage/r2";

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

  const { id: documentId } = await context.params;

  const { data: docRow } = await supabase
    .from("documents")
    .select("id, storage_key, renamed_filename, original_filename")
    .eq("id", documentId)
    .eq("workspace_id", ctx.workspace.id)
    .single();

  if (!docRow) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  const signed = await createPresignedDownloadUrl({
    storageKey: docRow.storage_key,
    downloadFilename: docRow.renamed_filename || docRow.original_filename,
  });

  if (!signed) {
    return NextResponse.json(
      { error: "Cloudflare R2 storage is not configured." },
      { status: 503 }
    );
  }

  return NextResponse.json({ url: signed.url });
}
