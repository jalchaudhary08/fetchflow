import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { AppShell } from "@/components/dashboard/app-shell";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";

export default async function RequestsPage() {
  const ctx = await getActiveWorkspaceContext();
  const supabase = await createServerSupabaseClient();
  if (!ctx || !supabase) redirect("/login");
  const { data, error } = await supabase.from("requests")
    .select("id,title,client_name,client_email,status,due_date,created_at")
    .eq("workspace_id", ctx.workspace.id).order("created_at", { ascending: false }).limit(100);
  const requests = data || [];
  return <AppShell workspaceName={ctx.workspace.name} email={ctx.user.email || "Signed in"}>
    <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-medium text-indigo-300">Workspace</p><h1 className="mt-1 font-display text-3xl font-bold text-white">Requests</h1><p className="mt-2 text-sm text-slate-400">Manage client document collection workflows.</p></div><Link href="/requests/new" className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"><Plus className="h-4 w-4"/>New request</Link></div>
    <section className="mt-8 overflow-hidden rounded-xl border border-slate-800 bg-surface/60">
      {error ? <p role="alert" className="p-5 text-sm text-rose-300">Requests could not be loaded. Refresh the page or try again.</p> : requests.length===0 ? <div className="px-5 py-14 text-center"><h2 className="font-semibold text-white">Nothing here yet</h2><p className="mt-2 text-sm text-slate-400">Create a request to start collecting documents.</p><Link href="/requests/new" className="mt-5 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Create request</Link></div> :
      <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="border-b border-slate-800 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4 font-medium">Request</th><th className="px-5 py-4 font-medium">Client</th><th className="px-5 py-4 font-medium">Status</th><th className="px-5 py-4 font-medium">Created</th></tr></thead><tbody className="divide-y divide-slate-800">{requests.map((r)=><tr key={r.id}><td className="px-5 py-4 font-medium"><Link href={`/requests/${r.id}`} className="text-white underline-offset-4 hover:text-indigo-300 hover:underline">{r.title}</Link></td><td className="px-5 py-4"><p className="text-slate-200">{r.client_name}</p><p className="text-xs text-slate-500">{r.client_email}</p></td><td className="px-5 py-4"><span className="rounded-full bg-indigo-500/10 px-2.5 py-1 text-xs capitalize text-indigo-200">{r.status.replace("_"," ")}</span></td><td className="px-5 py-4 text-slate-400">{new Date(r.created_at).toLocaleDateString()}</td></tr>)}</tbody></table></div>}
    </section>
  </AppShell>;
}
