import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Clock3, FileCheck2, Files, Plus } from "lucide-react";
import { AppShell } from "@/components/dashboard/app-shell";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";

function statusClass(status: string) {
  if (status === "completed") return "bg-emerald-500/10 text-emerald-300";
  if (status === "in_review") return "bg-amber-500/10 text-amber-300";
  return "bg-indigo-500/10 text-indigo-300";
}

export default async function DashboardPage() {
  const ctx = await getActiveWorkspaceContext();
  const supabase = await createServerSupabaseClient();
  if (!ctx || !supabase) redirect("/login");

  const [recentResult, totalResult, activeResult, completedResult] = await Promise.all([
    supabase.from("requests")
      .select("id,title,client_name,status,due_date,created_at")
      .eq("workspace_id", ctx.workspace.id)
      .order("created_at", { ascending: false })
      .limit(8),
    supabase.from("requests")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", ctx.workspace.id),
    supabase.from("requests")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", ctx.workspace.id)
      .in("status", ["pending", "in_review"]),
    supabase.from("requests")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", ctx.workspace.id)
      .eq("status", "completed"),
  ]);

  const rows = recentResult.data || [];
  const stats = [
    { label: "Total requests", value: totalResult.error ? "—" : String(totalResult.count ?? 0), icon: Files },
    { label: "Active requests", value: activeResult.error ? "—" : String(activeResult.count ?? 0), icon: Clock3 },
    { label: "Completed", value: completedResult.error ? "—" : String(completedResult.count ?? 0), icon: FileCheck2 },
  ];

  return <AppShell workspaceName={ctx.workspace.name} email={ctx.user.email || "Signed in"}>
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-sm font-medium text-indigo-300">Workspace overview</p><h1 className="mt-1 font-display text-3xl font-bold text-white">Good to see you</h1><p className="mt-2 text-sm text-slate-400">Here’s the latest activity in {ctx.workspace.name}.</p></div>
      <Link href="/requests/new" className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"><Plus className="h-4 w-4"/>Create request</Link>
    </div>
    <div className="mt-8 grid gap-4 sm:grid-cols-3">{stats.map(({label,value,icon:Icon})=><section key={label} className="rounded-xl border border-slate-800 bg-surface/70 p-5"><div className="flex items-center justify-between text-sm text-slate-400"><span>{label}</span><Icon className="h-4 w-4 text-indigo-300"/></div><p className="mt-4 font-display text-3xl font-bold text-white">{value}</p></section>)}</div>
    <section className="mt-8 overflow-hidden rounded-xl border border-slate-800 bg-surface/60">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4"><div><h2 className="font-semibold text-white">Recent requests</h2><p className="mt-1 text-xs text-slate-500">Your latest client document collections</p></div><Link href="/requests" className="inline-flex items-center gap-1 text-sm font-medium text-indigo-300 hover:text-indigo-200">View all <ArrowUpRight className="h-4 w-4"/></Link></div>
      {recentResult.error ? <p role="alert" className="p-5 text-sm text-rose-300">Recent requests could not be loaded. Refresh the page or try again.</p> : rows.length===0 ? <div className="px-5 py-12 text-center"><Files className="mx-auto h-8 w-8 text-slate-600"/><h3 className="mt-3 font-semibold text-white">No requests yet</h3><p className="mt-1 text-sm text-slate-400">Create your first checklist and send a secure upload link to a client.</p><Link href="/requests/new" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"><Plus className="h-4 w-4"/>Create first request</Link></div> :
      <div className="divide-y divide-slate-800">{rows.map((r)=><div key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="font-medium text-white">{r.title}</p><p className="mt-1 text-xs text-slate-500">{r.client_name} · {new Date(r.created_at).toLocaleDateString()}</p></div><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusClass(r.status)}`}>{r.status.replace("_"," ")}</span></div>)}</div>}
    </section>
  </AppShell>;
}
