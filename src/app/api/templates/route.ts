import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";
import { createTemplateSchema } from "@/lib/validators/requests";

export async function GET() {
  const ctx = await getActiveWorkspaceContext();
  const supabase = await createServerSupabaseClient();
  if (!ctx || !supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("templates")
    .select("*, template_items(*)")
    .eq("workspace_id", ctx.workspace.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ templates: data || [] });
}

export async function POST(request: Request) {
  const ctx = await getActiveWorkspaceContext();
  const supabase = await createServerSupabaseClient();
  if (!ctx || !supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createTemplateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { data: templateId, error: createError } = await supabase.rpc("create_template_with_items", {
    p_template: {
      workspace_id: ctx.workspace.id,
      name: parsed.data.name,
      industry: parsed.data.industry,
      description: parsed.data.description || null,
    },
    p_items: parsed.data.items.map((item, idx) => ({
      title: item.title,
      instructions: item.instructions || null,
      is_required: item.isRequired,
      sort_order: idx,
    })),
  });

  if (createError || !templateId) {
    return NextResponse.json(
      { error: createError?.message || "Failed to create template and checklist." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, templateId: templateId as string });
}
