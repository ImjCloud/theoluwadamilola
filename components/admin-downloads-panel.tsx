"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { endAdminSession, hasAdminSession, startAdminSession } from "@/lib/admin-client";

type Doc={id:string;slug:string;title:string;description:string;file_name:string;file_size:number;active:boolean;created_at:string};
type RequestRow={id:string;email:string;document_id:string;status:string;requested_at:string;email_sent_at:string|null;downloaded_at:string|null;expires_at:string};
type EventRow={id:string;document_id:string|null;event_type:string;created_at:string};
type Data={configured:boolean;documents:Doc[];requests:RequestRow[];events:EventRow[]};
const date=(v:string|null)=>v?new Date(v).toLocaleString():"—";
export function AdminDownloadsPanel(){
 const [secret,setSecret]=useState("");const [unlocked,setUnlocked]=useState(false);const [data,setData]=useState<Data|null>(null);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [query,setQuery]=useState("");
 const load=useCallback(async(key?:string)=>{if(key)await startAdminSession(key);else if(!(await hasAdminSession()))return false;const r=await fetch("/api/downloads/admin/",{credentials:"same-origin",cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not load download data.");setData(d);setUnlocked(true);setSecret("");return true;},[]);
 useEffect(() => {
    let active = true;

    hasAdminSession()
      .then((hasSession) => {
        if (active && hasSession) {
          load().catch(() => {});
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [load]);
 const docs=data?.documents??[];const requests=data?.requests??[];const events=data?.events??[];
 const totalDownloads=events.filter(e=>e.event_type==="downloaded").length;const filtered=requests.filter(r=>r.email.toLowerCase().includes(query.toLowerCase()));
 async function upload(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;setBusy(true);setMessage("");try{const r=await fetch("/api/downloads/admin/",{method:"POST",credentials:"same-origin",body:new FormData(form)});const d=await r.json();if(!r.ok)throw new Error(d.error||"Upload failed.");form.reset();await load();setMessage("Document uploaded to private storage.");}catch(err){setMessage(err instanceof Error?err.message:"Upload failed.");}finally{setBusy(false);}}
 async function toggle(doc:Doc){setBusy(true);try{const r=await fetch("/api/downloads/admin/",{method:"PATCH",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:doc.id,active:!doc.active})});if(!r.ok)throw new Error("Could not update document.");await load();}catch(err){setMessage(err instanceof Error?err.message:"Update failed.");}finally{setBusy(false);}}
 async function migrateExisting(){setBusy(true);setMessage("");try{const r=await fetch("/api/downloads/admin/migrate/",{method:"POST",credentials:"same-origin"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Migration failed.");await load();setMessage(`Imported ${d.imported?.length??0} documents; skipped ${d.skipped?.length??0}. ${d.errors?.length?`${d.errors.length} item(s) need review.`:"No migration errors."}`);}catch(err){setMessage(err instanceof Error?err.message:"Migration failed.");}finally{setBusy(false);}}
 if(!unlocked)return <form onSubmit={e=>{e.preventDefault();setBusy(true);load(secret).catch(err=>setMessage(err.message)).finally(()=>setBusy(false));}} className="max-w-md rounded-3xl border border-line bg-paper p-6"><label className="block text-sm font-semibold text-ink">Admin secret<input type="password" value={secret} onChange={e=>setSecret(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-line bg-surface px-3"/></label><Button className="mt-4" type="submit" disabled={busy}>Unlock download analytics</Button>{message&&<p className="mt-3 text-sm text-red-600">{message}</p>}</form>;
 if(!data?.configured)return <p className="rounded-2xl border border-line p-5 text-sm text-muted">Supabase is not configured. The dashboard will become active after the database migration and environment setup.</p>;
 return <div className="grid gap-8">
 <div className="flex justify-end"><Button size="sm" variant="secondary" onClick={async()=>{await endAdminSession();setUnlocked(false);setData(null);}}>Lock admin</Button></div>
 <div className="grid gap-3 sm:grid-cols-3"><Metric label="Private documents" value={docs.length}/><Metric label="Email requests" value={requests.length}/><Metric label="Recorded downloads" value={totalDownloads}/></div>
 <form onSubmit={upload} className="grid gap-4 rounded-3xl border border-line bg-paper p-5 sm:p-7"><div><h2 className="text-xl font-semibold text-ink">Add gated documents</h2><p className="mt-1 text-sm text-muted">Upload one file or select several PDFs together. Files are stored in private Supabase Storage and delivered by expiring email links.</p></div><label className="text-sm font-medium">Title (optional for a single file; batch uploads use filenames)<input name="title" maxLength={120} className="mt-1 w-full rounded-xl border border-line bg-surface p-3"/></label><label className="text-sm font-medium">Description<textarea name="description" maxLength={500} rows={2} className="mt-1 w-full rounded-xl border border-line bg-surface p-3"/></label><label className="text-sm font-medium">Files<input name="files" type="file" required multiple accept=".pdf,.doc,.docx,.pptx,.xlsx,.txt,.zip" className="mt-2 block w-full text-sm"/><span className="mt-1 block text-xs text-muted">Up to 20 files, 20 MB each. PDF, DOC, DOCX, PPTX, XLSX, TXT or ZIP.</span></label><Button type="submit" disabled={busy}>{busy?"Saving…":"Upload to private catalogue"}</Button>{message&&<p role="status" className="text-sm text-muted">{message}</p>}</form>
 <section className="rounded-3xl border border-brand/20 bg-surface p-5 sm:p-7"><h2 className="text-xl font-semibold text-ink">Import existing private documents</h2><p className="mt-2 text-sm leading-6 text-muted">Copy eligible document files from the CMS, project-media and reference-letter buckets into the gated catalogue. Existing image previews are not moved.</p><Button className="mt-4" variant="secondary" disabled={busy} onClick={migrateExisting}>{busy?"Importing…":"Import existing private documents"}</Button></section>
 <section className="grid gap-3"><h2 className="text-xl font-semibold text-ink">Document catalogue</h2>{docs.map(doc=><article key={doc.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-paper p-4"><div><p className="font-semibold text-ink">{doc.title}</p><p className="text-xs text-muted">{doc.file_name} · {(doc.file_size/1024).toFixed(0)} KB · {doc.slug}</p></div><Button size="sm" variant="secondary" disabled={busy} onClick={()=>toggle(doc)}>{doc.active?"Disable requests":"Enable requests"}</Button></article>)}</section>
 <section className="grid gap-3"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><h2 className="text-xl font-semibold text-ink">Email and download activity</h2><a href="/api/downloads/admin/export/" className="text-sm font-semibold text-brand underline">Export CSV</a></div><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Filter by email" className="h-10 rounded-xl border border-line bg-surface px-3 text-sm"/></div><div className="overflow-x-auto rounded-2xl border border-line"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-surface text-xs uppercase text-muted"><tr><th className="p-3">Email</th><th className="p-3">Document</th><th className="p-3">Status</th><th className="p-3">Requested</th><th className="p-3">Downloaded</th></tr></thead><tbody>{filtered.map(row=><tr key={row.id} className="border-t border-line"><td className="p-3">{row.email}</td><td className="p-3">{docs.find(d=>d.id===row.document_id)?.title??"Document"}</td><td className="p-3">{row.status}</td><td className="p-3">{date(row.requested_at)}</td><td className="p-3">{date(row.downloaded_at)}</td></tr>)}</tbody></table></div><p className="text-xs text-muted">Showing the latest 500 requests. Event history retained separately for reporting.</p></section>
 </div>;
}
function Metric({label,value}:{label:string;value:number}){return <div className="rounded-2xl border border-line bg-paper p-5"><p className="text-sm text-muted">{label}</p><p className="mt-2 text-3xl font-semibold text-ink">{value.toLocaleString()}</p></div>}
