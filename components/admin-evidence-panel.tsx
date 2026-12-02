"use client";
import { useCallback, useEffect, useState } from "react";
import { endAdminSession, hasAdminSession, startAdminSession } from "@/lib/admin-client";
import { Button } from "@/components/ui/button";

type Evidence = { id:string; evidence_code:string; project_slug:string|null; claim_title:string; evidence_type:string; source_title:string; source_date:string|null; owner_or_attestor:string|null; attestor_role_or_relationship:string|null; contribution_scope:string|null; verification_status:string; confidentiality:string; public_summary:string|null; review_notes:string|null; storage_bucket:string|null };
const projects = ["executive-website-health-dashboard","signal","product-os-2","docflow","wht-receipt-automation","career-publications","other"];
const statuses = ["owner-confirmed","received-not-reviewed","inspected","corroborated","rejected","superseded"];
const types = ["certificate","attestation","recommendation","acceptance","email","screenshot","report","usage_record","test_record","process_artefact","publication","other"];
const confidentialities = ["public-approved","anonymised","confidential","restricted"];
export function AdminEvidencePanel(){
 const [secret,setSecret]=useState(""); const [unlocked,setUnlocked]=useState(false); const [items,setItems]=useState<Evidence[]>([]); const [busy,setBusy]=useState(false); const [message,setMessage]=useState(""); 
 const load = useCallback(async (key?: string): Promise<Evidence[] | false> => {
    if (key) await startAdminSession(key);
    else if (!(await hasAdminSession())) return false;

    const response = await fetch("/api/evidence/admin/", {
      credentials: "same-origin",
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error((await response.json()).error ?? "Could not load evidence register.");
    }

    const data = await response.json();
    return data.items ?? [];
  }, []);

  const applyLoad = useCallback((loaded: Evidence[]) => {
    setItems(loaded);
    setUnlocked(true);
    setSecret("");
  }, []);
 useEffect(() => { load().then((loaded) => { if (loaded !== false) applyLoad(loaded); }).catch(() => {}); }, [load, applyLoad]);
 async function create(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const formElement=e.currentTarget;setBusy(true);setMessage("");try{const form=new FormData(formElement);const payload=Object.fromEntries(form.entries());delete payload.file;const r=await fetch("/api/evidence/admin/",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const data=await r.json();if(!r.ok)throw new Error(data.error??"Could not create record.");const file=form.get("file");if(file instanceof File&&file.size){const upload=new FormData();upload.set("id",data.id);upload.set("file",file);const ur=await fetch("/api/evidence/admin/upload/",{method:"POST",credentials:"same-origin",body:upload});const ud=await ur.json();if(!ur.ok)throw new Error(ud.error??"Record saved, but upload failed.");}setMessage("Evidence record saved.");formElement.reset();const loaded = await load(); if (loaded !== false) applyLoad(loaded);}catch(err){setMessage(err instanceof Error?err.message:"Save failed.");}finally{setBusy(false);}}
 async function update(item:Evidence,field:"verification_status"|"confidentiality",value:string){setBusy(true);try{const body={id:item.id,verification_status:field==="verification_status"?value:item.verification_status,confidentiality:field==="confidentiality"?value:item.confidentiality,review_notes:item.review_notes,public_summary:item.public_summary};const r=await fetch("/api/evidence/admin/",{method:"PATCH",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});if(!r.ok)throw new Error((await r.json()).error??"Update failed.");const loaded = await load(); if (loaded !== false) applyLoad(loaded);}catch(err){setMessage(err instanceof Error?err.message:"Update failed.");}finally{setBusy(false);}}
 if(!unlocked)return <form onSubmit={e=>{e.preventDefault();setBusy(true);load(secret).then(loaded=>{if(loaded!==false)applyLoad(loaded);}).catch(err=>setMessage(err.message)).finally(()=>setBusy(false));}} className="max-w-md rounded-3xl border border-line bg-paper p-6"><label className="block text-sm font-semibold text-ink">Admin secret<input type="password" value={secret} onChange={e=>setSecret(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-line bg-surface px-3"/></label><Button className="mt-4" type="submit" disabled={busy}>Unlock register</Button>{message&&<p className="mt-3 text-sm text-red-600">{message}</p>}</form>;
 return <div className="grid gap-8">
 <div className="flex justify-end"><Button size="sm" variant="secondary" onClick={async()=>{await endAdminSession();setUnlocked(false);}}>Lock admin</Button></div>
 <form onSubmit={create} className="grid gap-4 rounded-3xl border border-line bg-paper p-5 sm:p-7">
 <div><h2 className="text-xl font-semibold text-ink">Add evidence record</h2><p className="mt-1 text-sm leading-6 text-muted">Store confidential source files in the dedicated private bucket. Files are never published on the public portfolio.</p></div>
 <div className="grid gap-4 md:grid-cols-2">
 <label className="text-sm font-medium">Evidence code<input name="evidence_code" required placeholder="DOCFLOW-CTO-003" className="mt-1 w-full rounded-xl border border-line bg-surface p-3"/></label>
 <label className="text-sm font-medium">Project<select name="project_slug" className="mt-1 w-full rounded-xl border border-line bg-surface p-3">{projects.map(p=><option key={p} value={p}>{p.replaceAll("-"," ")}</option>)}</select></label>
 <label className="text-sm font-medium md:col-span-2">Claim supported<input name="claim_title" required placeholder="Four client organisations currently use DocFlow" className="mt-1 w-full rounded-xl border border-line bg-surface p-3"/></label>
 <label className="text-sm font-medium">Evidence type<select name="evidence_type" className="mt-1 w-full rounded-xl border border-line bg-surface p-3">{types.map(t=><option key={t} value={t}>{t.replaceAll("_"," ")}</option>)}</select></label>
 <label className="text-sm font-medium">Source title<input name="source_title" required placeholder="CTO confirmation letter" className="mt-1 w-full rounded-xl border border-line bg-surface p-3"/></label>
 <label className="text-sm font-medium">Source date<input type="date" name="source_date" className="mt-1 w-full rounded-xl border border-line bg-surface p-3"/></label>
 <label className="text-sm font-medium">Owner / attestor<input name="owner_or_attestor" className="mt-1 w-full rounded-xl border border-line bg-surface p-3"/></label>
 <label className="text-sm font-medium">Attestor role / relationship<input name="attestor_role_or_relationship" placeholder="Chief Technology Officer" className="mt-1 w-full rounded-xl border border-line bg-surface p-3"/></label>
 <label className="text-sm font-medium">Contribution scope<input name="contribution_scope" className="mt-1 w-full rounded-xl border border-line bg-surface p-3"/></label>
 <label className="text-sm font-medium">Verification status<select name="verification_status" className="mt-1 w-full rounded-xl border border-line bg-surface p-3">{statuses.map(s=><option key={s}>{s}</option>)}</select></label>
 <label className="text-sm font-medium">Confidentiality<select name="confidentiality" className="mt-1 w-full rounded-xl border border-line bg-surface p-3">{confidentialities.map(s=><option key={s}>{s}</option>)}</select></label>
 <label className="text-sm font-medium md:col-span-2">Review notes<textarea name="review_notes" rows={2} className="mt-1 w-full rounded-xl border border-line bg-surface p-3"/></label>
 <label className="text-sm font-medium md:col-span-2">Private evidence file<input type="file" name="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.txt,.csv,.xlsx" className="mt-2 block w-full text-sm"/><span className="mt-1 block text-xs text-muted">Maximum 20MB. PDF, Office documents, images, CSV and text. Confidentiality defaults to private; public summaries require explicit approval.</span></label>
 </div><Button type="submit" disabled={busy}>{busy?"Saving…":"Save evidence record"}</Button>{message&&<p role="status" className="text-sm text-muted">{message}</p>}
 </form>
 <section className="grid gap-3"><div><h2 className="text-xl font-semibold text-ink">Evidence register</h2><p className="mt-1 text-sm text-muted">{items.length} records · metadata visible only inside the authenticated admin workspace.</p></div>
 {items.length===0?<p className="rounded-2xl border border-line p-5 text-sm text-muted">No records yet. Apply the evidence SQL migration before creating records.</p>:items.map(item=><article key={item.id} className="rounded-2xl border border-line bg-paper p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold tracking-wide text-brand">{item.evidence_code} · {item.project_slug??"General"}</p><h3 className="mt-1 font-semibold text-ink">{item.claim_title}</h3><p className="mt-1 text-sm text-muted">{item.source_title} · {item.evidence_type}</p></div><span className="rounded-full border border-line px-3 py-1 text-xs text-muted">{item.confidentiality}</span></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs text-muted">Verification status<select value={item.verification_status} disabled={busy} onChange={e=>update(item,"verification_status",e.target.value)} className="mt-1 block w-full rounded-lg border border-line bg-surface p-2 text-sm text-ink">{statuses.map(s=><option key={s}>{s}</option>)}</select></label><label className="text-xs text-muted">Confidentiality<select value={item.confidentiality} disabled={busy} onChange={e=>update(item,"confidentiality",e.target.value)} className="mt-1 block w-full rounded-lg border border-line bg-surface p-2 text-sm text-ink">{confidentialities.map(s=><option key={s}>{s}</option>)}</select></label></div><div className="mt-3 flex flex-wrap gap-3 text-sm">{item.storage_bucket?<a className="font-semibold text-brand underline" href={`/api/evidence/admin/file/${item.id}/`} target="_blank" rel="noreferrer">Preview private file</a>:<span className="text-muted">No source file attached</span>}</div></article>)}
 </section></div>;
}
