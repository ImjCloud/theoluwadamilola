"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { endAdminSession, hasAdminSession, startAdminSession } from "@/lib/admin-client";

type Media = { url: string; label: string; type: string };
type Payload = Record<string, unknown> & {
  slug: string; title: string; category: string; period: string; role: string;
  summary: string; problem: string; approach: string; outcome: string;
  tools: string[]; kpi: string; state: string; deliverables: string[]; media?: Media[];
  maturity?: string; statusNote?: string; statusLabel?: string; decision?: string; evidenceNotes?: string[]; limitations?: string[];
};
type Row = { id: string; slug: string; title: string; payload: Payload; published: boolean; updated_at: string };
type Revision = { id: string; slug: string; title: string; published: boolean; created_at: string };
type StarterProject = Payload & { maturity?: string; statusNote?: string };
const starter: Payload = { slug: "new-project", title: "New project", category: "Product / technology", period: "2026", role: "Business Analyst", summary: "", problem: "", approach: "", outcome: "", tools: [], kpi: "Evidence-led outcome", state: "published", deliverables: [], maturity: "In development", media: [] };
const fields: { key: keyof Payload; label: string; hint: string; multiline?: boolean }[] = [
  { key: "title", label: "Project title", hint: "A clear, recruiter-friendly name" },
  { key: "slug", label: "URL slug", hint: "lowercase-words-separated-by-hyphens" },
  { key: "category", label: "Category", hint: "e.g. Digital transformation" },
  { key: "period", label: "Period", hint: "e.g. 2025 to 2026" },
  { key: "role", label: "Your role", hint: "Describe your actual contribution" },
  { key: "summary", label: "Overview", hint: "A concise explanation of the project", multiline: true },
  { key: "problem", label: "Problem / context", hint: "What needed to change?", multiline: true },
  { key: "approach", label: "Your role and actions", hint: "What you personally analysed, designed or coordinated", multiline: true },
  { key: "decision", label: "Your decisions", hint: "Describe the decisions you owned or contributed to", multiline: true },
  { key: "statusLabel", label: "Public status label", hint: "e.g. Internal operational tool · in use (reported)" },
  { key: "outcome", label: "Outcome", hint: "Only state outcomes supported by evidence", multiline: true },
  { key: "kpi", label: "Evidence / headline", hint: "A grounded metric or evidence-led statement" },
];

export function AdminProjectsPanel({ starterProjects = [] }: { starterProjects?: StarterProject[] }) {
  const [secret, setSecret] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [selected, setSelected] = useState<Row | null>(null);
  const [payload, setPayload] = useState<Payload>(starter);
  const [published, setPublished] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [json, setJson] = useState(JSON.stringify(starter, null, 2));
  const [preview, setPreview] = useState(false);
  const [previewed, setPreviewed] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (key?: string): Promise<{ items: Row[]; configured: boolean } | false> => {
    if (key) await startAdminSession(key);
    else if (!(await hasAdminSession())) return false;

    const response = await fetch("/api/projects/admin/", {
      credentials: "same-origin",
      cache: "no-store",
    });

    if (response.status === 401) {
      throw new Error("The admin secret was not accepted.");
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? "Unable to load project records.");
    }

    return {
      items: data.items ?? [],
      configured: data.configured === true,
    };
  }, []);

  const applyLoad = useCallback((loaded: { items: Row[]; configured: boolean }) => {
    setConfigured(loaded.configured);
    setRows(loaded.items);
    setUnlocked(true);
    setSecret("");
  }, []);
  useEffect(() => { load().then((loaded) => { if (loaded !== false) applyLoad(loaded); }).catch(() => {}); }, [load, applyLoad]);

  const update = (key: keyof Payload, value: unknown) => { setPreviewed(false); setPayload((current) => ({ ...current, [key]: value })); };
  function edit(row: Row | null) {
    const next = row ? { ...starter, ...row.payload, tools: Array.isArray(row.payload.tools) ? row.payload.tools : [], deliverables: Array.isArray(row.payload.deliverables) ? row.payload.deliverables : [], media: Array.isArray(row.payload.media) ? row.payload.media : [] } as Payload : { ...starter, tools: [], deliverables: [], media: [] };
    setSelected(row); setPublished(row?.published ?? false); setPayload(next); setJson(JSON.stringify(next, null, 2)); setShowAdvanced(false); setPreview(false); setPreviewed(false); setError(""); setRevisions([]);
    if (row && !row.id.startsWith("starter:")) fetch(`/api/projects/admin/?id=${encodeURIComponent(row.id)}`, { credentials: "same-origin", cache: "no-store" }).then((r) => r.json()).then((d) => setRevisions(d.revisions ?? [])).catch(() => setRevisions([]));
  }
  function syncJson(value: string) {
    setJson(value); setPreviewed(false);
    try { const parsed = JSON.parse(value) as Payload; setPayload(parsed); setError(""); } catch { /* keep draft text visible until valid JSON is entered */ }
  }
  async function restoreRevision(revision: Revision) {
    if (!selected || !window.confirm(`Restore the project version saved ${new Date(revision.created_at).toLocaleString()}? The current version will first be preserved.`)) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/projects/admin/", { method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ revisionId: revision.id }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error ?? "Restore failed.");
      const loaded = await load(); if (loaded !== false) applyLoad(loaded); const refreshed = await fetch(`/api/projects/admin/?id=${encodeURIComponent(selected.id)}`, { credentials: "same-origin", cache: "no-store" }).then((r) => r.json());
      const restored = (refreshed.items ?? []).find((item: Row) => item.id === selected.id) as Row | undefined; if (restored) edit(restored);
    } catch (e) { setError(e instanceof Error ? e.message : "Restore failed."); } finally { setBusy(false); }
  }
  async function save() {
    if (published && !previewed) { setError("Preview the current project draft before publishing. If you change any content, preview it again."); return; }
    setBusy(true); setError("");
    try {
      const finalPayload = showAdvanced ? JSON.parse(json) as Payload : payload;
      const slug = String(finalPayload.slug ?? "").trim(); const title = String(finalPayload.title ?? "").trim();
      if (!slug || !title) throw new Error("Project title and URL slug are required.");
      if (["summary", "problem", "approach", "outcome"].some((key) => !String(finalPayload[key] ?? "").trim())) throw new Error("Complete the overview, problem, approach and outcome fields before saving.");
      const isDatabaseRecord = Boolean(selected && !selected.id.startsWith("starter:"));
      const response = await fetch("/api/projects/admin/", { method: isDatabaseRecord ? "PUT" : "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...(isDatabaseRecord && selected ? { id: selected.id } : {}), slug, title, payload: finalPayload, published }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error ?? "Save failed.");
      const loaded = await load(); if (loaded !== false) applyLoad(loaded); edit(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Save failed."); } finally { setBusy(false); }
  }
  async function uploadMedia(file: File) {
    setBusy(true); setError("");
    try {
      const form = new FormData(); form.append("file", file);
      const response = await fetch("/api/projects/media/", { method: "POST", credentials: "same-origin", body: form });
      const result = await response.json(); if (!response.ok) throw new Error(result.error ?? "Upload failed.");
      setPreviewed(false); setPayload((current) => ({ ...current, media: [...(current.media ?? []), { url: result.url as string, label: result.name as string, type: result.type as string }] }));
    } catch (e) { setError(e instanceof Error ? e.message : "Upload failed."); } finally { setBusy(false); }
  }
  function moveMedia(index: number, direction: -1 | 1) {
    const media = [...(payload.media ?? [])]; const target = index + direction; if (target < 0 || target >= media.length) return;
    [media[index], media[target]] = [media[target], media[index]]; update("media", media);
  }
  function removeMedia(index: number) { update("media", (payload.media ?? []).filter((_, i) => i !== index)); }
  async function remove(row: Row) {
    if (row.id.startsWith("starter:")) return;
    if (!window.confirm(`Delete ${row.title}? This removes the database record but preserves revision history.`)) return;
    const response = await fetch("/api/projects/admin/", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: row.id }) });
    if (!response.ok) { const result = await response.json(); setError(result.error ?? "Delete failed."); return; }
    const loaded = await load(); if (loaded !== false) applyLoad(loaded); if (selected?.id === row.id) edit(null);
  }

  const toolsText = useMemo(() => (payload.tools ?? []).join(", "), [payload.tools]);
  const deliverablesText = useMemo(() => (payload.deliverables ?? []).join("\n"), [payload.deliverables]);
  const visibleRows = useMemo(() => {
    const overridden = new Set(rows.map((row) => row.slug));
    const baseline = starterProjects.filter((project) => !overridden.has(project.slug)).map((project) => ({ id: `starter:${project.slug}`, slug: project.slug, title: project.title, payload: project, published: true, updated_at: "", sourceManaged: true } as Row));
    return [...rows, ...baseline];
  }, [rows, starterProjects]);
  const projectStats = useMemo(() => ({
    published: visibleRows.filter((row) => row.published).length,
    drafts: visibleRows.filter((row) => !row.published).length,
    incomplete: visibleRows.filter((row) => ["summary", "problem", "approach", "outcome"].some((key) => !String(row.payload?.[key] ?? "").trim())).length,
  }), [visibleRows]);
  if (!unlocked) return <form className="max-w-lg rounded-3xl border border-line bg-paper p-6" onSubmit={(e) => { e.preventDefault(); load(secret).then((loaded) => { if (loaded !== false) applyLoad(loaded); }).catch((err) => setError(err.message)); }}><label className="block text-sm font-semibold text-ink">Admin secret<input type="password" value={secret} onChange={(e) => setSecret(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-line bg-surface px-4" /></label><Button className="mt-4" type="submit">Unlock project manager</Button>{error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}</form>;

  return <div className="grid gap-8 xl:grid-cols-[.72fr_1.28fr]">
    <section className="h-fit rounded-3xl border border-line bg-paper p-5"><div className="flex items-center justify-between gap-3"><h2 className="font-semibold text-ink">Project records</h2><div className="flex gap-2"><Button size="sm" variant="secondary" onClick={async () => { await endAdminSession(); setUnlocked(false); }}>Lock</Button><Button size="sm" onClick={() => edit(null)}>New project</Button></div></div>
      {!configured ? <p className="mt-4 rounded-xl bg-amber-500/5 p-3 text-sm leading-6 text-muted">Supabase service credentials are not configured. Add the database migration and server credentials before saving database-backed records.</p> : <div className="mt-4 grid grid-cols-3 gap-2"><div className="rounded-xl bg-surface p-3"><p className="text-xl font-semibold tabular-nums text-ink">{projectStats.published}</p><p className="text-[11px] text-muted">Published</p></div><div className="rounded-xl bg-surface p-3"><p className="text-xl font-semibold tabular-nums text-ink">{projectStats.drafts}</p><p className="text-[11px] text-muted">Drafts</p></div><div className="rounded-xl bg-surface p-3"><p className="text-xl font-semibold tabular-nums text-ink">{projectStats.incomplete}</p><p className="text-[11px] text-muted">Needs content</p></div></div>}
      <div className="mt-4 grid gap-2">{visibleRows.map((row) => <div key={row.id} className={`rounded-2xl border p-3 ${selected?.id === row.id ? "border-brand/50 bg-brand/5" : "border-line"}`}><button className="w-full text-left" onClick={() => edit(row)}><span className="block font-semibold text-ink">{row.title}</span><span className="mt-1 block text-xs text-muted">{row.published ? "Published" : "Draft"} · {row.slug}</span>{["summary", "problem", "approach", "outcome"].some((key) => !String(row.payload?.[key] ?? "").trim()) ? <span className="mt-1 inline-flex rounded-full bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-700">Needs content</span> : null}<span className="mt-1 block text-[11px] text-muted">{row.id.startsWith("starter:") ? "Source-managed baseline · editing creates a database override" : `Updated ${new Date(row.updated_at).toLocaleDateString()}`}</span></button><div className="mt-2 flex gap-3"><button className="text-xs font-semibold text-brand" onClick={() => edit(row)}>{row.id.startsWith("starter:") ? "Create editable override" : "Edit / history"}</button>{!row.id.startsWith("starter:") ? <button className="text-xs font-semibold text-red-600" onClick={() => remove(row)}>Delete</button> : null}</div></div>)}</div>
      {configured && rows.length === 0 && starterProjects.length === 0 ? <p className="mt-4 text-sm text-muted">No project records are available.</p> : null}
    </section>
    <section className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="eyebrow">Case study editor</p><h2 className="mt-1 text-xl font-semibold text-ink">{selected ? `Edit ${selected.title}` : "Create a project"}</h2></div><label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} /> Publish record</label></div>
      <p className="mt-2 text-xs leading-5 text-muted">Use the guided fields for normal edits. Keep claims evidence-led. Draft records remain hidden from the public project list.</p>
      <div className="mt-5 flex flex-wrap gap-2"><Button size="sm" variant="secondary" onClick={() => { if (!preview) setPreviewed(true); setPreview(!preview); }}>{preview ? "Back to editor" : "Preview draft"}</Button><Button size="sm" variant="secondary" onClick={() => { setShowAdvanced(!showAdvanced); setJson(JSON.stringify(payload, null, 2)); }}>{showAdvanced ? "Guided editor" : "Advanced JSON"}</Button></div>
      {preview ? <div className="mt-5 rounded-2xl border border-line bg-surface p-5"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-semibold uppercase tracking-wider text-brand">{payload.category || "Project category"}</span><span className="text-xs text-muted">{payload.period} · {payload.role}</span></div><h3 className="mt-3 text-2xl font-semibold tracking-tight text-ink">{payload.title || "Untitled project"}</h3><p className="mt-3 leading-7 text-muted">{payload.summary || "Add a project overview to preview it here."}</p><div className="mt-5 grid gap-4 md:grid-cols-2">{([ ["Problem", payload.problem], ["My role", payload.approach], ["My decisions", payload.decision], ["Delivered", (payload.deliverables ?? []).join("\n")], ["Outcome", payload.outcome], ["Evidence", (payload.evidenceNotes ?? []).join("\n")], ["Status", payload.statusLabel || payload.maturity] ] as const).map(([label, value]) => <div key={label} className="rounded-xl border border-line bg-paper p-4"><h4 className="text-sm font-semibold text-ink">{label}</h4><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">{String(value || "Not provided yet")}</p></div>)}</div><div className="mt-4"><p className="text-xs font-semibold uppercase tracking-wider text-muted">Tools and methods</p><p className="mt-2 text-sm text-ink">{(payload.tools ?? []).join(" · ") || "Not specified"}</p></div><p className="mt-4 text-xs text-muted">This is an editorial preview of the current draft, not a pixel-perfect rendering of the public project page.</p></div> : showAdvanced ? <div className="mt-5"><label className="block text-sm font-semibold text-ink">Full project payload <textarea spellCheck={false} value={json} onChange={(e) => syncJson(e.target.value)} rows={24} className="mt-2 w-full rounded-2xl border border-line bg-surface p-4 font-mono text-xs leading-6 text-ink" /></label><p className="mt-2 text-xs text-muted">Advanced mode is useful for optional sections, evidenceNotes, limitations and custom metadata. JSON must be valid before saving.</p></div> : <div className="mt-5 grid gap-4 sm:grid-cols-2">{fields.map((field) => <label key={field.key} className={`block text-sm font-semibold text-ink ${field.multiline ? "sm:col-span-2" : ""}`}>{field.label}{field.multiline ? <textarea rows={4} value={String(payload[field.key] ?? "")} onChange={(e) => update(field.key, e.target.value)} placeholder={field.hint} className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-normal leading-6" /> : <input value={String(payload[field.key] ?? "")} onChange={(e) => update(field.key, e.target.value)} placeholder={field.hint} className="mt-2 h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm font-normal" />}</label>)}
        <label className="block text-sm font-semibold text-ink">Delivery maturity<select value={String(payload.maturity ?? "In development")} onChange={(e) => update("maturity", e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm font-normal"><option>Operational</option><option>In development</option><option>Implemented; verification pending</option></select></label>
        <label className="block text-sm font-semibold text-ink">Status note <span className="font-normal text-muted">(optional)</span><input value={String(payload.statusNote ?? "")} onChange={(e) => update("statusNote", e.target.value)} placeholder="Clarify what is live or still being verified" className="mt-2 h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm font-normal" /></label>
        <label className="block text-sm font-semibold text-ink sm:col-span-2">Tools / platforms <span className="font-normal text-muted">(comma separated)</span><input value={toolsText} onChange={(e) => update("tools", e.target.value.split(",").map((v) => v.trim()).filter(Boolean))} placeholder="Jira, Figma, SQL" className="mt-2 h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm font-normal" /></label>
        <label className="block text-sm font-semibold text-ink sm:col-span-2">Deliverables <span className="font-normal text-muted">(one per line)</span><textarea rows={3} value={deliverablesText} onChange={(e) => update("deliverables", e.target.value.split("\n").map((v) => v.trim()).filter(Boolean))} placeholder="Requirements specification\nProcess map\nUAT plan" className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-normal" /></label>
        <label className="block text-sm font-semibold text-ink sm:col-span-2">Evidence and validation <span className="font-normal text-muted">(one per line; public-safe descriptions only)</span><textarea rows={4} value={(payload.evidenceNotes ?? []).join("\n")} onChange={(e) => update("evidenceNotes", e.target.value.split("\n"))} placeholder="Source, date, what it supports and any verification boundary" className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-normal" /></label>
        <label className="block text-sm font-semibold text-ink sm:col-span-2">Scope and limitations <span className="font-normal text-muted">(one per line)</span><textarea rows={3} value={(payload.limitations ?? []).join("\n")} onChange={(e) => update("limitations", e.target.value.split("\n"))} className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-normal" /></label>
        <div className="sm:col-span-2"><label className="block rounded-2xl border border-dashed border-line p-4 text-sm font-semibold text-ink">Add project media or supporting document <span className="block text-xs font-normal text-muted">JPG, PNG, WEBP, PDF, DOC or DOCX · max 15MB · private Supabase storage</span><input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx" disabled={!configured || busy} onChange={(e) => { const file = e.target.files?.[0]; if (file) uploadMedia(file); e.currentTarget.value = ""; }} className="mt-3 block w-full text-sm font-normal" /></label>
          {(payload.media ?? []).length ? <div className="mt-3 grid gap-2">{(payload.media ?? []).map((asset, index) => <div key={`${asset.url}-${index}`} className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-3">{asset.type?.startsWith("image/") ?           <Image src={asset.url} alt={asset.label || "Project evidence"} width={56} height={56} unoptimized className="size-14 rounded-lg border border-line object-cover" /> : <span className="grid size-14 place-items-center rounded-lg bg-surface text-xs font-bold text-muted">{asset.type?.includes("pdf") ? "PDF" : "FILE"}</span>}<div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{asset.label || `Evidence ${index + 1}`}</p><p className="text-xs text-muted">Position {index + 1} · {asset.type || "File"}</p></div><div className="flex gap-1"><Button size="sm" variant="secondary" disabled={index === 0} onClick={() => moveMedia(index, -1)}>↑</Button><Button size="sm" variant="secondary" disabled={index === (payload.media?.length ?? 0) - 1} onClick={() => moveMedia(index, 1)}>↓</Button><Button size="sm" variant="secondary" onClick={() => removeMedia(index)}>Remove</Button></div></div>)}</div> : <p className="mt-2 text-xs text-muted">No media attached. Add images or documents above; use the arrows to control gallery order. Removing an item here detaches it from this case study; it does not immediately delete the stored file.</p>}</div>
      </div>}
      {selected ? <div className="mt-6 rounded-2xl border border-line p-4"><div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-ink">Version history</h3><span className="text-xs text-muted">{revisions.length} saved versions</span></div>{revisions.length ? <div className="mt-3 space-y-2">{revisions.map((revision) => <div key={revision.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface p-3"><div><p className="text-xs font-medium text-ink">{revision.title}</p><p className="mt-1 text-[11px] text-muted">{new Date(revision.created_at).toLocaleString()} · {revision.published ? "Published" : "Draft"}</p></div><Button size="sm" variant="secondary" disabled={busy} onClick={() => restoreRevision(revision)}>Restore</Button></div>)}</div> : <p className="mt-2 text-xs text-muted">No previous versions yet. A snapshot is created whenever this record is updated.</p>}</div> : null}
      {error ? <p className="mt-4 rounded-xl bg-red-500/5 p-3 text-sm text-red-600" role="alert">{error}</p> : null}
      <div className="mt-6 flex flex-wrap items-center gap-3"><Button disabled={busy || !configured || preview} onClick={save}>{busy ? "Saving…" : selected ? "Save project changes" : "Create project"}</Button>{selected || payload.title !== starter.title ? <Button variant="secondary" disabled={busy} onClick={() => edit(null)}>Clear editor</Button> : null}<span className="text-xs text-muted">{published ? (previewed ? "Draft previewed. Saving will publish this record." : "Preview the current draft before publishing.") : "This record will remain a private draft."}</span></div>
    </section>
  </div>;
}
