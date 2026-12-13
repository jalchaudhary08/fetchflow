import { notFound } from "next/navigation";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hashToken,isTokenUsable } from "@/lib/security/tokens";
import { ClientUpload } from "@/components/portal/client-upload";

export const dynamic="force-dynamic";

export default async function ClientPortalPage({params}:{params:Promise<{token:string}>}){
 const {token}=await params;const admin=createAdminSupabaseClient();if(!admin) return <main className="flex min-h-screen items-center justify-center bg-obsidian p-5 text-slate-100"><p>Secure upload portal is temporarily unavailable. Please contact the sender.</p></main>;
 const {data:req}=await admin.from("requests").select("id,workspace_id,client_name,title,status,expires_at,single_use,used_at").eq("token_hash",hashToken(token)).maybeSingle();
 if(!req)notFound();
 const usability=isTokenUsable({status:req.status,expiresAt:req.expires_at,singleUse:req.single_use,usedAt:req.used_at});
 const [{data:workspace,error:workspaceError},{data:items,error:itemsError}]=await Promise.all([
  admin.from("workspaces").select("name,brand_color").eq("id",req.workspace_id).single(),
  admin.from("request_items").select("id,title,instructions,is_required,status").eq("request_id",req.id).order("sort_order")
 ]);
 if(workspaceError||itemsError||!items) return <main className="flex min-h-screen items-center justify-center bg-obsidian p-5 text-slate-100"><p role="alert">We could not load this secure upload request. Please try again later or contact the sender.</p></main>;
 return <main className="min-h-screen bg-obsidian px-4 py-10 text-slate-100"><div className="mx-auto max-w-2xl">
 <header className="mb-8"><div className="inline-flex items-center gap-2 font-display text-lg font-bold text-white"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600">F</span>FetchFlow</div><p className="mt-5 text-sm font-medium text-indigo-300">{workspace?.name||"Secure client portal"}</p><h1 className="mt-2 font-display text-3xl font-bold text-white">{req.title}</h1><p className="mt-2 text-sm text-slate-400">Hi {req.client_name}, upload the requested documents below. No account is required.</p></header>
 {!usability.valid?<section className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5"><h2 className="font-semibold text-amber-200">This link is unavailable</h2><p className="mt-2 text-sm text-amber-100/80">{usability.reason}</p></section>:req.status==="completed"?<section className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5"><h2 className="font-semibold text-emerald-200">Request completed</h2><p className="mt-2 text-sm text-emerald-100/80">All required documents have been approved. Thank you.</p></section>:<><section className="mb-5 rounded-xl border border-slate-800 bg-surface/60 p-5"><h2 className="font-semibold text-white">Before you upload</h2><p className="mt-2 text-sm text-slate-400">Accepted formats: PDF, JPG, PNG and WEBP. Maximum file size: 25 MB per file. Your uploads are checked before they are submitted for review.</p></section><ClientUpload token={token} items={(items||[]) as never[]}/></>}
 <p className="mt-8 text-center text-xs text-slate-600">This is a private document collection link. Do not forward it to anyone else.</p></div></main>;
}
