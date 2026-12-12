import { redirect } from "next/navigation";
import { AppShell } from "@/components/dashboard/app-shell";
import { BillingPlans } from "@/components/billing/billing-plans";
import { getActiveWorkspaceContext } from "@/lib/workspace/context";
import { PLANS } from "@/lib/billing/plans";
export default async function BillingPage(){const ctx=await getActiveWorkspaceContext();if(!ctx)redirect("/login");return <AppShell workspaceName={ctx.workspace.name} email={ctx.user.email||"Signed in"}><div className="mx-auto max-w-5xl"><p className="text-sm font-medium text-indigo-300">Plans and usage</p><h1 className="mt-1 font-display text-3xl font-bold text-white">Billing</h1><p className="mt-2 text-sm text-slate-400">Current plan: <span className="font-semibold capitalize text-white">{ctx.workspace.plan}</span>. Choose a plan to continue to secure checkout.</p><div className="mt-8"><BillingPlans currentPlan={ctx.workspace.plan} plans={Object.values(PLANS).map(p=>({id:p.id,name:p.name,inr:p.priceInrMonthly,usd:p.priceUsdMonthly,features:p.features}))}/></div></div></AppShell>;}
