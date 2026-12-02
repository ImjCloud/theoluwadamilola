"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileText, ImageIcon, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { endAdminSession, hasAdminSession, startAdminSession } from "@/lib/admin-client";

type Letter = { name: string; url: string; size: number | null; uploadedAt: string | null };
type ReferenceLoadResult = { configured: boolean; letters: Letter[] };

function displayName(fileName: string) {
  return fileName.replace(/^\d+-/, "").replace(/\.(pdf|jpe?g|png|webp)$/i, "");
}

function isImageFile(fileName: string) {
  return /\.(jpe?g|png|webp)$/i.test(fileName);
}

export function AdminReferencesPanel() {
  const [secret, setSecret] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [configured, setConfigured] = useState(true);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const response = await fetch("/api/references/");
    const result = await response.json() as { configured?: boolean; letters?: Letter[] };
    return {
      configured: result.configured !== false,
      letters: result.letters ?? [],
    };
  }, []);

  const applyLoad = useCallback((result: ReferenceLoadResult, savedSecret?: string) => {
    setConfigured(result.configured);
    setLetters(result.letters);
    setSecret("");
    if (savedSecret) setUnlocked(true);
    setStatus("idle");
  }, []);

  useEffect(() => { hasAdminSession().then((valid) => { if (valid) { setUnlocked(true); load().then(applyLoad).catch(() => setStatus("error")); } }); }, [applyLoad, load]);

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/references/admin/", {
        method: "POST",
        credentials: "same-origin",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Upload failed.");
      applyLoad(await load());
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleDelete(fileName: string) {
    try {
      await fetch("/api/references/admin/", {
        method: "DELETE",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName }),
      });
      setLetters((current) => current.filter((letter) => letter.name !== fileName));
    } catch {
      setUploadError("Could not delete that file. Please try again.");
    }
  }

  if (!unlocked) {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setStatus("loading");
          startAdminSession(secret).then(() => load()).then((result) => { setUnlocked(true); applyLoad(result); }).catch(() => setStatus("error"));
        }}
        className="max-w-sm rounded-3xl border border-line bg-paper p-6 shadow-card"
      >
        <label className="block text-sm font-semibold text-ink">Admin secret
          <input type="password" value={secret} onChange={(event) => setSecret(event.target.value)} className="mt-2 h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
        </label>
        <Button type="submit" variant="brand" className="mt-4">Unlock</Button>
      </form>
    );
  }

  if (!configured) {
    return <p className="rounded-3xl border border-dashed border-line p-8 text-sm text-muted">Supabase storage environment variables are not set on this deployment yet. See the README.</p>;
  }

  return (
    <div className="grid gap-6">
      <div className="flex justify-end"><Button variant="secondary" size="sm" onClick={async () => { await endAdminSession(); setUnlocked(false); }}>Lock admin</Button></div>
      <div className="rounded-3xl border border-dashed border-brand/35 bg-brand/5 p-6">
        <input ref={fileInputRef} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={handleUpload} className="hidden" id="letter-upload" />
        <label htmlFor="letter-upload" className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-gradient px-5 py-3 text-sm font-semibold text-brand-foreground shadow-glow transition">
          {uploading ? <Loader2 size={16} className="animate-spin-slow" /> : <Upload size={16} />} {uploading ? "Uploading..." : "Upload a file"}
        </label>
        <p className="mt-3 text-xs text-muted">PDF, JPG, PNG or WEBP, up to 10MB. Goes live immediately, no approval step needed since you&apos;re the one uploading it.</p>
        {uploadError ? <p className="mt-3 text-sm text-red-600" role="alert">{uploadError}</p> : null}
      </div>

      {status === "loading" ? <Loader2 className="animate-spin-slow text-brand" /> : null}

      {status === "idle" && letters.length === 0 ? <p className="rounded-3xl border border-dashed border-line p-8 text-sm text-muted">No reference letters uploaded yet.</p> : null}

      <div className="grid gap-3">
        {letters.map((letter) => (
          <div key={letter.name} className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-4 shadow-card">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">{isImageFile(letter.name) ? <ImageIcon size={18} /> : <FileText size={18} />}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{displayName(letter.name)}</p>
              <a href={letter.url} target="_blank" rel="noreferrer" className="text-xs text-brand hover:underline">Preview</a>
            </div>
            <Button size="sm" variant="secondary" onClick={() => handleDelete(letter.name)}><Trash2 size={14} /> Delete</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
