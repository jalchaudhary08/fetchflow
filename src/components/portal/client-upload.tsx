"use client";
import { useState } from "react";

type Item={id:string;title:string;instructions:string|null;is_required:boolean;status:string};
export function ClientUpload({token,items}:{token:string;items:Item[]}){
 const [files,setFiles]=useState<Record<string,File|null>>({});const [notes,setNotes]=useState<Record<string,string>>({});const [busy,setBusy]=useState("");const [done,setDone]=useState<string[]>([]);const [error,setError]=useState("");
 async function upload(item:Item){
  const file=files[item.id];if(!file)return;setBusy(item.id);setError("");
  try{
   const init=await fetch(`/api/portal/${encodeURIComponent(token)}/upload-url`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requestItemId:item.id,filename:file.name,mimeType:file.type,sizeBytes:file.size})});
   const data=await init.json();if(!init.ok)throw new Error(data.error||"Could not prepare upload.");
   const put=await fetch(data.uploadUrl,{method:"PUT",headers:{"Content-Type":file.type},body:file});
   if(!put.ok)throw new Error("File upload failed. Check the file type and try again.");
   const confirm=await fetch(`/api/portal/${encodeURIComponent(token)}/confirm`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requestItemId:item.id,storageKey:data.storageKey,originalFilename:file.name,renamedFilename:data.renamedFilename,mimeType:file.type,sizeBytes:file.size,clientNote:notes[item.id]||""})});
   const confirmed=await confirm.json();if(!confirm.ok)throw new Error(confirmed.error||"The uploaded file could not be verified.");
   setDone(current=>[...current,item.id]);setFiles(current=>({...current,[item.id]:null}));
  }catch(err){setError(err instanceof Error?err.message:"Upload failed.");}
  finally{setBusy("");}
 }
 const accepted=".pdf,.jpg,.jpeg,.png,.webp";
 return <div className="space-y-4">{error&&<p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
 {items.map(item=><article key={item.id} className="rounded-xl border border-slate-800 bg-surface/70 p-5"><div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="font-semibold text-white">{item.title}</h2><p className="mt-1 text-xs text-slate-400">{item.is_required?"Required":"Optional"} · {item.instructions||"Please upload a clear copy."}</p></div><span className="rounded-full bg-indigo-500/10 px-2.5 py-1 text-xs capitalize text-indigo-200">{done.includes(item.id)?"uploaded":item.status.replace("_"," ")}</span></div>
 {(!done.includes(item.id)&&item.status!=="approved")&&<div className="mt-4 space-y-3"><input type="file" accept={accepted} onChange={e=>setFiles(current=>({...current,[item.id]:e.target.files?.[0]||null}))} className="block w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"/><p className="text-xs text-slate-500">PDF, JPG, PNG or WEBP · maximum 25 MB</p><textarea rows={2} maxLength={500} value={notes[item.id]||""} onChange={e=>setNotes(current=>({...current,[item.id]:e.target.value}))} placeholder="Optional note for the reviewer" className="w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400"/><button disabled={!files[item.id]||!!busy} onClick={()=>upload(item)} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40">{busy===item.id?"Uploading and verifying…":"Upload document"}</button></div>}
 {item.status==="approved"&&<p className="mt-3 text-sm text-emerald-300">This document has been approved.</p>}
 </article>)}</div>;
}
