import { redirect } from "next/navigation";
import { AppShell } from "@/components/dashboard/app-shell";
import { BillingPlans } from "@/components/billing/billing-plans";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function BillingPage({searchParams}:{searchParams:Promise<{checkout?:string}>}){
 const ctx=await getActiveWorkspaceContext();const supabase=await createServerSupabaseClient();if(!ctx||!supabase)redirect("/login");
 const params=await searchParams;
 return <AppShell workspaceName={ctx.workspace.name} email={ctx.user.email||"Signed in"}>
 <div className="mb-7"><p className="text-sm font-medium text-indigo-300">Workspace</p><h1 className="mt-1 font-display text-3xl font-bold text-white">Plans & billing</h1><p className="mt-2 text-sm text-slate-400">Choose the capacity and tools your team needs.</p></div>
 {params.checkout==="success"&&<p role="status" className="mb-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">Checkout returned successfully. Plan activation is confirmed only after the verified billing webhook updates your workspace.</p>}
 {params.checkout==="canceled"&&<p className="mb-5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">Checkout was canceled. Your current plan has not been changed here.</p>}
 <BillingPlans currentPlan={ctx.workspace.plan}/>
 </AppShell>;
}
