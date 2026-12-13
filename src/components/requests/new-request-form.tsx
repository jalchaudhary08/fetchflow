"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Item = { title: string; instructions: string; isRequired: boolean };
const blankItem = (): Item => ({ title: "", instructions: "", isRequired: true });

export function NewRequestForm({ initialItems }: { initialItems?: Item[] }) {
  const router = useRouter();
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [reminderIntervalHours, setReminderIntervalHours] = useState(48);
  const [singleUse, setSingleUse] = useState(false);
  const [items, setItems] = useState<Item[]>(initialItems?.length ? initialItems : [{ ...blankItem(), title: "Identity document" }]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [portalUrl, setPortalUrl] = useState("");
  const [emailStatus, setEmailStatus] = useState<{ sent: boolean; reason?: string } | null>(null);
  const [copied, setCopied] = useState(false);

  function updateItem(index: number, patch: Partial<Item>) {
    setItems(current => current.map((item, i) => i === index ? { ...item, ...patch } : item));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setPortalUrl("");
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientName, clientEmail, clientPhone, title, notes, dueDate, reminderIntervalHours, singleUse, items }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not create request.");
      setPortalUrl(result.portalUrl);
      setEmailStatus(result.emailStatus ?? { sent: false, reason: "Email delivery status is unavailable." });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const field = "mt-1 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500";
  const label = "block text-sm font-medium text-slate-300";

  if (portalUrl) return <section className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6">
    <h2 className="text-lg font-semibold text-emerald-200">Request created</h2>
    <p className="mt-2 text-sm text-emerald-100/80">Your private client portal link is ready. Share it only with the intended client.</p>
    {emailStatus?.sent ? <p role="status" className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">Invitation email sent successfully.</p> : <p role="alert" className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">Invitation email was not sent{emailStatus?.reason ? ": " + emailStatus.reason : "."} Copy the secure link below and share it directly with your client.</p>}
    <div className="mt-4 break-all rounded-lg border border-emerald-500/20 bg-obsidian/50 p-3 text-sm text-white">{portalUrl}</div>
    <div className="mt-4 flex flex-wrap gap-3">
      <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(portalUrl); setCopied(true); } catch { setCopied(false); } }} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">{copied ? "Copied" : "Copy link"}</button>
      <button type="button" onClick={() => router.push("/requests")} className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-white">View requests</button>
      <button type="button" onClick={() => { setPortalUrl(""); setEmailStatus(null); setCopied(false); setClientName(""); setClientEmail(""); setClientPhone(""); setTitle(""); setNotes(""); setDueDate(""); setItems(initialItems?.length ? initialItems : [{ ...blankItem(), title: "Identity document" }]); }} className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-white">Create another</button>
    </div>
  </section>;

  return <form onSubmit={submit} className="space-y-6 rounded-xl border border-slate-800 bg-surface/60 p-5 sm:p-7">
    {error && <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p>}
    <section className="grid gap-4 sm:grid-cols-2">
      <label className={label}>Client name<input required minLength={2} maxLength={120} value={clientName} onChange={e=>setClientName(e.target.value)} className={field}/></label>
      <label className={label}>Client email<input required type="email" maxLength={180} value={clientEmail} onChange={e=>setClientEmail(e.target.value)} className={field}/></label>
      <label className={label}>Phone (optional)<input type="tel" maxLength={30} value={clientPhone} onChange={e=>setClientPhone(e.target.value)} className={field}/></label>
      <label className={label}>Request title<input required minLength={2} maxLength={160} value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. New client onboarding" className={field}/></label>
    </section>
    <label className={label}>Instructions for client<textarea maxLength={2000} rows={3} value={notes} onChange={e=>setNotes(e.target.value)} className={field}/></label>
    <section>
      <div className="flex items-center justify-between gap-3"><h2 className="font-semibold text-white">Document checklist</h2><button type="button" disabled={items.length>=30} onClick={()=>setItems(current=>[...current,blankItem()])} className="rounded-lg border border-indigo-500/40 px-3 py-2 text-xs font-semibold text-indigo-200 disabled:opacity-40">Add item</button></div>
      <div className="mt-3 space-y-3">{items.map((item,index)=><div key={index} className="rounded-lg border border-slate-700 p-4">
        <div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Item {index+1}</span><button type="button" disabled={items.length===1} onClick={()=>setItems(current=>current.filter((_,i)=>i!==index))} className="text-xs text-rose-300 disabled:opacity-30">Remove</button></div>
        <input required minLength={2} maxLength={150} aria-label={`Checklist item ${index+1} title`} value={item.title} onChange={e=>updateItem(index,{title:e.target.value})} placeholder="Document name" className={field}/>
        <input maxLength={500} aria-label={`Checklist item ${index+1} instructions`} value={item.instructions} onChange={e=>updateItem(index,{instructions:e.target.value})} placeholder="Instructions (optional)" className={field}/>
        <label className="mt-3 flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" checked={item.isRequired} onChange={e=>updateItem(index,{isRequired:e.target.checked})}/>Required document</label>
      </div>)}</div>
    </section>
    <section className="grid gap-4 sm:grid-cols-2">
      <label className={label}>Due date (optional)<input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)} min={new Date().toISOString().slice(0,10)} className={field}/></label>
      <label className={label}>Reminder interval<select value={reminderIntervalHours} onChange={e=>setReminderIntervalHours(Number(e.target.value))} className={field}><option value={12}>Every 12 hours</option><option value={24}>Every 24 hours</option><option value={48}>Every 2 days</option><option value={72}>Every 3 days</option><option value={168}>Every week</option><option value={336}>Every 2 weeks</option></select></label>
    </section>
    <label className="flex items-start gap-3 text-sm text-slate-300"><input type="checkbox" checked={singleUse} onChange={e=>setSingleUse(e.target.checked)} className="mt-1"/>Expire the client link after its first successful upload session.</label>
    <div className="flex flex-wrap gap-3"><button disabled={busy} type="submit" className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50">{busy?"Creating…":"Create secure request"}</button><button type="button" onClick={()=>router.push("/requests")} className="rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300">Cancel</button></div>
  </form>;
}
