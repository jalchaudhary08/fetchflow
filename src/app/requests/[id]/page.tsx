import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/dashboard/app-shell";
import { RequestDetailActions } from "@/components/requests/request-detail-actions";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";

export default async function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const ctx = await getActiveWorkspaceContext();
  const supabase = await createServerSupabaseClient();
  if (!ctx || !supabase) redirect("/login");
  const { id } = await params;
  const { data: request, error } = await supabase.from("requests")
    .select("id,title,client_name,client_email,status,due_date,created_at,expires_at")
    .eq("id", id).eq("workspace_id", ctx.workspace.id).maybeSingle();
  if (error || !request) notFound();
  const [{ data: items, error: itemsError }, { data: documents, error: documentsError }] = await Promise.all([
    supabase.from("request_items").select("id,title,instructions,is_required,status,rejection_reason").eq("request_id", id).eq("workspace_id", ctx.workspace.id).order("sort_order"),
    supabase.from("documents").select("id,request_item_id,original_filename,renamed_filename,mime_type,size_bytes,created_at,ai_precheck_status,ai_precheck_summary").eq("request_id", id).eq("workspace_id", ctx.workspace.id).order("created_at", { ascending: false }),
  ]);
  if (itemsError || documentsError || !items || !documents) {
    console.error("[requests/detail] Failed to load request documents:", itemsError?.message || documentsError?.message);
    throw new Error("Request documents could not be loaded. Please refresh the page.");
  }
  return <AppShell workspaceName={ctx.workspace.name} email={ctx.user.email || "Signed in"}>
    <div className="mx-auto max-w-5xl">
      <Link href="/requests" className="text-sm text-indigo-300 hover:text-indigo-200">← Back to requests</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-medium text-indigo-300">Request details</p><h1 className="mt-1 font-display text-3xl font-bold text-white">{request.title}</h1><p className="mt-2 text-sm text-slate-400">{request.client_name} · {request.client_email}</p></div><span className="rounded-full bg-indigo-500/10 px-3 py-1.5 text-xs capitalize text-indigo-200">{request.status.replace("_"," ")}</span></div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3"><div className="rounded-lg border border-slate-800 bg-surface/60 p-4"><p className="text-xs text-slate-500">Created</p><p className="mt-1 text-sm text-white">{new Date(request.created_at).toLocaleString()}</p></div><div className="rounded-lg border border-slate-800 bg-surface/60 p-4"><p className="text-xs text-slate-500">Due date</p><p className="mt-1 text-sm text-white">{request.due_date || "Not set"}</p></div><div className="rounded-lg border border-slate-800 bg-surface/60 p-4"><p className="text-xs text-slate-500">Link expires</p><p className="mt-1 text-sm text-white">{request.expires_at ? new Date(request.expires_at).toLocaleString() : "Not available"}</p></div></div>
      <div className="mt-6"><RequestDetailActions requestId={id} /></div>
      <section className="mt-8 rounded-xl border border-slate-800 bg-surface/60 p-5"><h2 className="font-semibold text-white">Checklist and uploaded documents</h2>
        <div className="mt-4 space-y-4">{(items||[]).map(item=>{const docs=(documents||[]).filter(doc=>doc.request_item_id===item.id);return <article key={item.id} className="rounded-lg border border-slate-700 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-medium text-white">{item.title}</h3><p className="mt-1 text-xs text-slate-500">{item.is_required?"Required":"Optional"} · {item.status.replace("_"," ")}</p>{item.instructions&&<p className="mt-2 text-sm text-slate-400">{item.instructions}</p>}</div></div>{item.rejection_reason&&<p className="mt-3 rounded bg-rose-500/10 p-3 text-sm text-rose-200">Review note: {item.rejection_reason}</p>}
          {docs.length===0?<p className="mt-3 text-sm text-slate-500">No file uploaded yet.</p>:docs.map(doc=><div key={doc.id} className="mt-3 rounded-lg bg-obsidian/70 p-3"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm text-white">{doc.renamed_filename||doc.original_filename}</p><p className="mt-1 text-xs text-slate-500">{doc.mime_type} · {(doc.size_bytes/1024/1024).toFixed(2)} MB · {new Date(doc.created_at).toLocaleString()}</p>{doc.ai_precheck_summary&&<p className="mt-2 text-xs text-slate-400">AI pre-check: {doc.ai_precheck_summary}</p>}</div><RequestDetailActions requestId={id} documentId={doc.id} itemId={item.id}/></div></div>)}
        </article>})}</div>
      </section>
    </div>
  </AppShell>;
}
