import { redirect } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/dashboard/app-shell";
import { RequestForm } from "@/components/requests/request-form";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function NewRequestPage(){
  const ctx=await getActiveWorkspaceContext();
  const supabase=await createServerSupabaseClient();
  if(!ctx||!supabase)redirect("/login");
  return <AppShell workspaceName={ctx.workspace.name} email={ctx.user.email||"Signed in"}>
    <div className="mb-7"><Link href="/requests" className="text-sm text-indigo-300 hover:text-indigo-200">← Back to requests</Link><h1 className="mt-3 font-display text-3xl font-bold text-white">Create a request</h1><p className="mt-2 text-sm text-slate-400">Build a checklist and create a private upload link for your client.</p></div>
    <div className="max-w-3xl"><RequestForm/></div>
  </AppShell>;
}
