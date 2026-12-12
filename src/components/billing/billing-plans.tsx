"use client";
import { useState } from "react";
import { PLANS } from "@/lib/billing/plans";

export function BillingPlans({currentPlan}:{currentPlan:string}){
 const [busy,setBusy]=useState("");const [error,setError]=useState("");
 async function checkout(plan:"pro"|"agency",provider:"razorpay"|"stripe"){
  setBusy(plan+provider);setError("");
  try{const res=await fetch("/api/billing/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({plan,provider})});const data=await res.json();if(!res.ok)throw new Error(data.error||"Checkout is unavailable.");if(!data.checkoutUrl)throw new Error("Payment provider did not return a checkout link.");window.location.assign(data.checkoutUrl);}
  catch(err){setError(err instanceof Error?err.message:"Could not start checkout.");setBusy("");}
 }
 return <><div className="grid gap-5 lg:grid-cols-3">{Object.values(PLANS).map(plan=><section key={plan.id} className={`rounded-xl border p-5 ${currentPlan===plan.id?"border-indigo-400 bg-indigo-500/10":"border-slate-800 bg-surface/60"}`}><p className="text-sm font-semibold text-indigo-300">{plan.name}</p><p className="mt-3 font-display text-3xl font-bold text-white">{plan.priceInrMonthly===0?"Free":`₹${plan.priceInrMonthly.toLocaleString("en-IN")}`}<span className="text-sm font-normal text-slate-400"> / month</span></p><ul className="mt-5 space-y-3 text-sm text-slate-300">{plan.features.map(f=><li key={f} className="flex gap-2"><span className="text-emerald-300">✓</span>{f}</li>)}</ul><p className="mt-5 text-xs text-slate-500">{currentPlan===plan.id?"Current workspace plan":plan.id==="free"?"Included by default":"Upgrade available"}</p>{plan.id!=="free"&&currentPlan!==plan.id&&<div className="mt-4 grid gap-2"><button disabled={!!busy} onClick={()=>checkout(plan.id,"razorpay")} className="rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50">{busy===plan.id+"razorpay"?"Opening…":"Pay with Razorpay"}</button><button disabled={!!busy} onClick={()=>checkout(plan.id,"stripe")} className="rounded-lg border border-slate-700 px-3 py-2.5 text-sm text-slate-200 hover:bg-slate-800 disabled:opacity-50">{busy===plan.id+"stripe"?"Opening…":"Pay with Stripe"}</button></div>}</section>)}</div>{error&&<p role="alert" className="mt-5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}</>;
}
