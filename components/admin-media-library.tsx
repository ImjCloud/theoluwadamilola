"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, ExternalLink, FileImage, FileText, RefreshCw, Search, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { endAdminSession, hasAdminSession, startAdminSession } from "@/lib/admin-client";

type Asset = { id: string; bucket: string; name: string; size: number | null; mimeType: string | null; createdAt: string | null; url: string; removable: boolean; note: string };
const sizeLabel = (bytes: number | null) => bytes == null ? "Size unavailable" : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export function AdminMediaLibrary() {
  const [secret, setSecret] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [configured, setConfigured] = useState(true);

  const load = useCallback(async (password?: string): Promise<{ assets: Asset[]; configured: boolean } | false> => {
    if (password) await startAdminSession(password);
    else if (!(await hasAdminSession())) return false;

    const response = await fetch("/api/admin/media/", {
      credentials: "same-origin",
      cache: "no-store",
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? "Unable to load media assets.");
    }

    return { assets: data.assets ?? [], configured: data.configured === true };
  }, []);

  const applyLoad = useCallback((loaded: { assets: Asset[]; configured: boolean }) => {
    setConfigured(loaded.configured);
    setAssets(loaded.assets);
    setUnlocked(true);
    setSecret("");
  }, []);

  useEffect(() => { load().then((loaded) => { if (loaded !== false) applyLoad(loaded); }).catch(() => {}); }, [load, applyLoad]);
  const filtered = useMemo(() => assets.filter((asset) => `${asset.name} ${asset.bucket} ${asset.mimeType ?? ""}`.toLowerCase().includes(query.toLowerCase())), [assets, query]);

  async function remove(asset: Asset) {
    if (!window.confirm(`Permanently delete ${asset.name}? This cannot be undone.`)) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/media/", { method: "DELETE", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bucket: asset.bucket, name: asset.name }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Delete failed.");
      const loaded = await load(); if (loaded !== false) applyLoad(loaded);
    } catch (e) { setError(e instanceof Error ? e.message : "Delete failed."); }
    finally { setBusy(false); }
  }

  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); } catch { setError("Clipboard access was blocked by this browser."); }
  }

  async function upload(file: File) {
    setBusy(true); setError(""); setNotice("");
    try {
      const form = new FormData(); form.append("file", file);
      const response = await fetch("/api/projects/media/", { method: "POST", credentials: "same-origin", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Upload failed.");
      const loaded = await load(); if (loaded !== false) applyLoad(loaded);
      setNotice(`Uploaded ${result.name}. Add ${result.url} to the relevant project's media array before publishing.`);
    } catch (e) { setError(e instanceof Error ? e.message : "Upload failed."); }
    finally { setBusy(false); }
  }

  if (!unlocked) return <form className="max-w-lg rounded-3xl border border-line bg-paper p-6" onSubmit={(e) => { e.preventDefault(); load(secret).then((loaded) => { if (loaded !== false) applyLoad(loaded); }).catch((err) => setError(err.message)); }}><label className="block text-sm font-semibold text-ink">Admin secret<input type="password" autoComplete="current-password" value={secret} onChange={(e) => setSecret(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-line bg-surface px-4" /></label><Button className="mt-4" type="submit">Unlock media library</Button>{error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}</form>;

  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line bg-paper p-5"><div><p className="text-sm font-semibold text-ink">{assets.length} stored assets</p><p className="mt-1 text-xs text-muted">Private Supabase buckets Â· signed previews expire after 15 minutes</p></div><div className="flex gap-2"><label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl bg-brand px-3 text-xs font-semibold text-brand-foreground"><Upload size={14}/> Upload asset<input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx" disabled={busy} className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) upload(file); e.currentTarget.value = ""; }}/></label><Button size="sm" variant="secondary" onClick={() => load().then((loaded) => { if (loaded !== false) applyLoad(loaded); }).catch((e) => setError(e.message))}><RefreshCw size={14}/> Refresh</Button><Button size="sm" variant="secondary" onClick={async () => { await endAdminSession(); setUnlocked(false); }} >Lock</Button></div></div>
    {!configured ? <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-muted">Supabase Storage is not configured. Add the server environment variables and apply the storage migration before using this library.</div> : null}
    <label className="flex h-12 items-center gap-3 rounded-2xl border border-line bg-paper px-4"><Search size={17} className="text-muted"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search filenames, bucket or file typeâ€¦" className="w-full bg-transparent text-sm text-ink outline-none"/></label>
    {error ? <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600">{error}</p> : null}
    {notice ? <p role="status" className="rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-700">{notice}</p> : null}
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((asset) => {
      const image = asset.mimeType?.startsWith("image/");
      return <article key={asset.id} className="overflow-hidden rounded-3xl border border-line bg-paper">
        <div className="relative grid h-44 place-items-center bg-surface">{image ? <Image src={asset.url} alt={asset.name} fill sizes="(min-width: 1280px) 300px, (min-width: 640px) 50vw, 100vw" className="object-contain" unoptimized /> : asset.mimeType === "application/pdf" ? <FileText size={42} className="text-brand"/> : <FileImage size={42} className="text-muted"/>}</div>
        <div className="p-4"><p className="truncate text-sm font-semibold text-ink" title={asset.name}>{asset.name}</p><p className="mt-1 text-xs text-muted">{asset.bucket} Â· {sizeLabel(asset.size)}</p><p className="mt-3 min-h-10 text-xs leading-5 text-muted">{asset.note}</p><div className="mt-3 flex flex-wrap gap-2"><a href={asset.url} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 text-xs font-semibold text-ink">Preview <ExternalLink size={13}/></a><button onClick={() => copy(asset.url)} className="inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 text-xs font-semibold text-ink"><Copy size={13}/> Copy link</button>{asset.removable ? <button disabled={busy} onClick={() => remove(asset)} className="inline-flex h-9 items-center gap-1 rounded-xl border border-red-500/20 px-3 text-xs font-semibold text-red-600 disabled:opacity-50"><Trash2 size={13}/> Delete</button> : null}</div></div>
      </article>;
    })}</div>
    {filtered.length === 0 ? <div className="rounded-3xl border border-dashed border-line p-10 text-center text-sm text-muted">No assets match this search.</div> : null}
    <div className="rounded-3xl border border-line bg-surface p-5 text-sm leading-6 text-muted"><strong className="text-ink">Asset safety rules</strong><ul className="mt-2 list-disc space-y-1 pl-5"><li>Profile evidence is deleted through its profile record so the public listing stays consistent.</li><li>Reference letters are managed through their dedicated editor.</li><li>Project media can only be deleted after no database project references the file.</li><li>Use the project editor to upload replacement media, then update the project record before removing the old asset.</li></ul></div>
  </div>;
}

