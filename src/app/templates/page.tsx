import { redirect } from "next/navigation";
import { AppShell } from "@/components/dashboard/app-shell";
import { TemplatesManager } from "@/components/templates/templates-manager";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";

export default async function TemplatesPage() {
 const ctx=await getActiveWorkspaceContext();const supabase=await createServerSupabaseClient();if(!ctx||!supabase)redirect("/login");
 return <AppShell workspaceName={ctx.workspace.name} email={ctx.user.email||"Signed in"}><div className="mx-auto max-w-5xl"><p className="text-sm font-medium text-indigo-300">Reusable workflows</p><h1 className="mt-1 font-display text-3xl font-bold text-white">Templates</h1><p className="mt-2 text-sm text-slate-400">Save common document checklists and reuse them for new client requests.</p><div className="mt-8"><TemplatesManager/></div></div></AppShell>;
}
