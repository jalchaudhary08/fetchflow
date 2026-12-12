import Link from "next/link";
import { notFound,redirect } from "next/navigation";
import { AppShell } from "@/components/dashboard/app-shell";
import { ReviewPanel } from "@/components/requests/review-panel";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";

export default async function RequestDetailPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const ctx=await getActiveWorkspaceContext();const supabase=await createServerSupabaseClient();if(!ctx||!supabase)redirect("/login");
 const {data:req,error}=await supabase.from("requests").select("id,title,client_name,client_email,status,due_date,created_at,notes").eq("id",id).eq("workspace_id",ctx.workspace.id).maybeSingle();
 if(error||!req)notFound();
 const {data:items}=await supabase.from("request_items").select("id,title,instructions,is_required,status,rejection_reason,documents(id,original_filename,renamed_filename,size_bytes)").eq("request_id",id).eq("workspace_id",ctx.workspace.id).order("sort_order");
 return <AppShell workspaceName={ctx.workspace.name} email={ctx.user.email||"Signed in"}>
 <div className="mb-7"><Link href="/requests" className="text-sm text-indigo-300 hover:text-indigo-200">← Back to requests</Link><div className="mt-3 flex flex-wrap items-start justify-between gap-3"><div><h1 className="font-display text-3xl font-bold text-white">{req.title}</h1><p className="mt-2 text-sm text-slate-400">{req.client_name} · {req.client_email}</p></div><span className="rounded-full bg-indigo-500/10 px-3 py-1.5 text-xs capitalize text-indigo-200">{req.status.replace("_"," ")}</span></div></div>
 {req.notes&&<p className="mb-6 rounded-lg border border-slate-800 bg-surface/50 p-4 text-sm text-slate-300">{req.notes}</p>}
 <div className="mb-5"><h2 className="font-semibold text-white">Document checklist & review</h2><p className="mt-1 text-xs text-slate-500">Review each uploaded file. Corrections and rejections require a clear reason.</p></div>
 <ReviewPanel requestId={id} items={(items||[]) as never[]}/>
 </AppShell>;
}
