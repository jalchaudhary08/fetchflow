"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function RequestDetailActions({ requestId, documentId, itemId }: { requestId: string; documentId?: string; itemId?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [reason, setReason] = useState("");

  async function act(path: string, init?: RequestInit) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch(path, init);
      const data = response.headers.get("content-type")?.includes("application/json") ? await response.json() : null;
      if (!response.ok) throw new Error(data?.error || "Action failed.");
      if (data?.url) window.location.assign(data.url);
      else if (data?.portalUrl) { await navigator.clipboard.writeText(data.portalUrl); setMessage("Fresh client link copied."); }
      else { setMessage("Action completed."); router.refresh(); }
    } catch (error) { setMessage(error instanceof Error ? error.message : "Action failed."); }
    finally { setBusy(false); }
  }

  if (!documentId || !itemId) return <div className="flex flex-wrap gap-2">
    <button disabled={busy} onClick={()=>act(`/api/requests/${requestId}/remind`,{method:"POST"})} className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 disabled:opacity-50">Send reminder</button>
    <button disabled={busy} onClick={()=>act(`/api/requests/${requestId}/export`)} className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 disabled:opacity-50">Download ZIP</button>
    {message&&<p role="status" className="w-full text-xs text-slate-300">{message}</p>}
  </div>;

  async function review(decision: "approved"|"rejected"|"correction_requested") {
    await act(`/api/requests/${requestId}/review`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({itemId,decision,reason})});
  }
  return <div className="flex flex-wrap items-center gap-2">
    <button disabled={busy} onClick={()=>act(`/api/documents/${documentId}/download`)} className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 disabled:opacity-50">Download file</button>
    <input aria-label="Review reason" value={reason} onChange={e=>setReason(e.target.value)} maxLength={1000} placeholder="Reason required for rejection" className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-obsidian px-3 py-2 text-xs text-white"/>
    <button disabled={busy} onClick={()=>review("approved")} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Approve</button>
    <button disabled={busy||!reason.trim()} onClick={()=>review("rejected")} className="rounded-lg bg-rose-800 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Reject</button>
    <button disabled={busy||!reason.trim()} onClick={()=>review("correction_requested")} className="rounded-lg border border-amber-600/50 px-3 py-2 text-xs font-semibold text-amber-200 disabled:opacity-50">Request correction</button>
    {message&&<p role="status" className="w-full text-xs text-slate-300">{message}</p>}
  </div>;
}
