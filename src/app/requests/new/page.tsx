import { redirect } from "next/navigation";
import { AppShell } from "@/components/dashboard/app-shell";
import { NewRequestForm } from "@/components/requests/new-request-form";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";

export default async function NewRequestPage() {
  const ctx = await getActiveWorkspaceContext();
  const supabase = await createServerSupabaseClient();
  if (!ctx || !supabase) redirect("/login");
  return <AppShell workspaceName={ctx.workspace.name} email={ctx.user.email || "Signed in"}>
    <div className="mx-auto max-w-3xl">
      <p className="text-sm font-medium text-indigo-300">Client workflow</p>
      <h1 className="mt-1 font-display text-3xl font-bold text-white">Create a request</h1>
      <p className="mt-2 text-sm text-slate-400">Set up a secure checklist and send your client a private upload link.</p>
      <div className="mt-8"><NewRequestForm /></div>
    </div>
  </AppShell>;
}
