"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Plus, Trash2 } from "lucide-react";

type ChecklistItem = { title: string; instructions: string; isRequired: boolean };

export function RequestForm() {
  const router = useRouter();
  const [title,setTitle]=useState("");
  const [clientName,setClientName]=useState("");
  const [clientEmail,setClientEmail]=useState("");
  const [clientPhone,setClientPhone]=useState("");
  const [dueDate,setDueDate]=useState("");
  const [notes,setNotes]=useState("");
  const [items,setItems]=useState<ChecklistItem[]>([{title:"Identity document",instructions:"Upload a clear, readable copy.",isRequired:true}]);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [portalUrl,setPortalUrl]=useState("");
  const [copied,setCopied]=useState(false);

  function updateItem(index:number,patch:Partial<ChecklistItem>){
    setItems(current=>current.map((item,i)=>i===index?{...item,...patch}:item));
  }
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError("");
    try{
      const response=await fetch("/api/requests",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        title,clientName,clientEmail,clientPhone,dueDate,notes,reminderIntervalHours:48,singleUse:false,
        items:items.map(item=>({...item,isRequired:item.isRequired}))
      })});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"Could not create the request.");
      setPortalUrl(data.portalUrl);
    }catch(err){setError(err instanceof Error?err.message:"Something went wrong.");}
    finally{setBusy(false);}
  }
  async function copyLink(){
    try{await navigator.clipboard.writeText(portalUrl);setCopied(true);}
    catch{setError("Clipboard access was blocked. Select and copy the link manually.");}
  }
  if(portalUrl)return <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300"><Check className="h-6 w-6"/></div>
    <h2 className="mt-4 text-xl font-bold text-white">Request created</h2>
    <p className="mt-2 text-sm text-slate-300">Your secure client portal link is ready. Share it with the client. Email status is shown only if the email provider is configured.</p>
    <div className="mt-5 flex flex-col gap-2 sm:flex-row"><input readOnly value={portalUrl} className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-obsidian px-3 py-3 text-sm text-slate-200"/><button onClick={copyLink} className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500"><Copy className="h-4 w-4"/>{copied?"Copied":"Copy link"}</button></div>
    <button onClick={()=>router.push("/requests")} className="mt-5 text-sm font-semibold text-indigo-300 hover:text-indigo-200">Go to requests →</button>
  </section>;
  return <form onSubmit={submit} className="space-y-6">
    <section className="rounded-xl border border-slate-800 bg-surface/60 p-5">
      <h2 className="font-semibold text-white">Request details</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-300 sm:col-span-2">Request title<input required minLength={2} maxLength={160} value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. New client onboarding" className="mt-2 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-3 text-white outline-none focus:border-indigo-400"/></label>
        <label className="text-sm font-medium text-slate-300">Client name<input required minLength={2} value={clientName} onChange={e=>setClientName(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-3 text-white outline-none focus:border-indigo-400"/></label>
        <label className="text-sm font-medium text-slate-300">Client email<input required type="email" value={clientEmail} onChange={e=>setClientEmail(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-3 text-white outline-none focus:border-indigo-400"/></label>
        <label className="text-sm font-medium text-slate-300">Phone (optional)<input value={clientPhone} onChange={e=>setClientPhone(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-3 text-white outline-none focus:border-indigo-400"/></label>
        <label className="text-sm font-medium text-slate-300">Due date (optional)<input type="date" min={new Date().toISOString().slice(0,10)} value={dueDate} onChange={e=>setDueDate(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-3 text-white outline-none focus:border-indigo-400"/></label>
        <label className="text-sm font-medium text-slate-300 sm:col-span-2">Notes (optional)<textarea rows={3} maxLength={2000} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Add instructions for your client…" className="mt-2 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-3 text-white outline-none focus:border-indigo-400"/></label>
      </div>
    </section>
    <section className="rounded-xl border border-slate-800 bg-surface/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-white">Document checklist</h2><p className="mt-1 text-xs text-slate-500">Add the files your client needs to submit.</p></div><button type="button" disabled={items.length>=30} onClick={()=>setItems(current=>[...current,{title:"",instructions:"",isRequired:true}])} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 disabled:opacity-40"><Plus className="h-4 w-4"/>Add item</button></div>
      <div className="mt-4 space-y-3">{items.map((item,index)=><div key={index} className="rounded-lg border border-slate-800 bg-obsidian/70 p-4"><div className="flex items-start gap-3"><div className="flex-1 space-y-3"><label className="block text-xs font-medium text-slate-400">Document name<input required minLength={2} maxLength={150} value={item.title} onChange={e=>updateItem(index,{title:e.target.value})} placeholder="e.g. Proof of address" className="mt-1.5 w-full rounded-lg border border-slate-700 bg-surface px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400"/></label><label className="block text-xs font-medium text-slate-400">Instructions (optional)<input value={item.instructions} onChange={e=>updateItem(index,{instructions:e.target.value})} maxLength={500} className="mt-1.5 w-full rounded-lg border border-slate-700 bg-surface px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400"/></label><label className="inline-flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" checked={item.isRequired} onChange={e=>updateItem(index,{isRequired:e.target.checked})} className="accent-indigo-500"/>Required document</label></div><button type="button" disabled={items.length===1} onClick={()=>setItems(current=>current.filter((_,i)=>i!==index))} aria-label="Remove checklist item" className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-30"><Trash2 className="h-4 w-4"/></button></div></div>)}</div>
    </section>
    {error&&<p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}
    <button disabled={busy} className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50">{busy?"Creating request…":"Create secure request"}</button>
  </form>;
}
