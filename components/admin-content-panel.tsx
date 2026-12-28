"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, ImageIcon, Loader2, Pencil, Trash2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { endAdminSession, hasAdminSession, startAdminSession } from "@/lib/admin-client";
import { TagPicker } from "@/components/tag-picker";
import { awards, publications, publicWork } from "@/data/recognition";
import { skillGroups, toolLibrary } from "@/data/site";

const ALL_SKILL_NAMES = Array.from(
  new Set(skillGroups.flatMap((group) => group.skills.map((skill) => skill.replace(/\s*\(in progress\)\s*/i, "").trim()))),
);
const ALL_TOOL_NAMES = toolLibrary.map((tool) => tool.name);

type Section = "testimonials" | "references" | "certificates" | "skills" | "experience" | "awards" | "publications" | "publicwork";

const SECTION_OPTIONS: { value: Section; label: string }[] = [
  { value: "certificates", label: "Certificates" },
  { value: "skills", label: "Skills" },
  { value: "experience", label: "Work Experience" },
  { value: "awards", label: "Awards" },
  { value: "publications", label: "Publications" },
  { value: "publicwork", label: "Public work (talks, writing, open source)" },
  { value: "testimonials", label: "Testimony" },
  { value: "references", label: "Reference" },
];

const SECTION_LABELS: Record<string, string> = {
  certificates: "Certificates",
  skills: "Skills",
  experience: "Work Experience",
  awards: "Awards",
  publications: "Publications",
  publicwork: "Public work",
};

type ContentItem = {
  id: string;
  section: string;
  name: string;
  description: string | null;
  tools: string | null;
  organization: string | null;
  year: string | null;
  authors: string | null;
  source_url: string | null;
  file_name: string | null;
  image_name: string | null;
  starter_key: string | null;
  created_at: string;
};

type ContentRevision = { id: string; content_id: string; section: string; name: string; created_at: string };

type ContentLoadResult =
  | { authorized: false }
  | { authorized: true; configured: boolean; items: ContentItem[] };

export function AdminContentPanel() {
  const [secret, setSecret] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [configured, setConfigured] = useState(true);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [section, setSection] = useState<Section>("certificates");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [revisionState, setRevisionState] = useState<{
    contentId: string;
    revisions: ContentRevision[];
  }>({ contentId: "", revisions: [] });

  const revisions =
    editingItem && revisionState.contentId === editingItem.id
      ? revisionState.revisions
      : [];
  const formRef = useRef<HTMLFormElement>(null);

  const load = useCallback(async (key?: string) => {
    if (key) await startAdminSession(key); else if (!(await hasAdminSession())) return { authorized: false } as const;
    const response = await fetch("/api/content/admin/", { credentials: "same-origin", cache: "no-store" });
    if (response.status === 401) return { authorized: false } as const;
    if (!response.ok) throw new Error("Could not load content. Check that the database has been migrated.");
    const result = await response.json() as { configured?: boolean; items?: ContentItem[] };
    return {
      authorized: true,
      configured: result.configured !== false,
      items: result.items ?? [],
    } as const;
  }, []);

  useEffect(() => {
    if (editingItem) {
      formRef.current?.querySelector<HTMLInputElement>('[name="name"]')?.focus();
    }
  }, [editingItem]);

  useEffect(() => {
    if (!editingItem || editingItem.id.startsWith("starter-")) return;

    let active = true;
    const contentId = editingItem.id;

    fetch(`/api/content/admin/?id=${encodeURIComponent(contentId)}`, {
      credentials: "same-origin",
      cache: "no-store",
    })
      .then((response) =>
        response.ok
          ? response.json()
          : Promise.reject(new Error("Could not load record history."))
      )
      .then((result) => {
        if (active) {
          setRevisionState({
            contentId,
            revisions: result.revisions ?? [],
          });
        }
      })
      .catch(() => {
        if (active) {
          setRevisionState({
            contentId,
            revisions: [],
          });
        }
      });

    return () => {
      active = false;
    };
  }, [editingItem]);

  async function restoreContentRevision(revision: ContentRevision) {
    if (!window.confirm(`Restore “${revision.name}” from ${new Date(revision.created_at).toLocaleString()}? The current version will first be preserved.`)) return;
    setUploading(true); setUploadError(null);
    try {
      const response = await fetch("/api/content/admin/", { method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ revisionId: revision.id }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error ?? "Restore failed.");
      const loaded = await load(); applyLoad("", loaded);
      const restored = loaded.authorized ? loaded.items.find((item) => item.id === revision.content_id) : undefined;
      if (restored) setEditingItem(restored);
    } catch (error) { setUploadError(error instanceof Error ? error.message : "Restore failed."); }
    finally { setUploading(false); }
  }

  const applyLoad = useCallback((key: string, result: ContentLoadResult) => {
    setSecret("");
    if (!result.authorized) {
      setStatus("error");
      setUnlocked(false);
      return;
    }
    setConfigured(result.configured);
    setItems(result.items);
    setUnlocked(true);
    setStatus("idle");
  }, []);

  useEffect(() => { load().then((result) => applyLoad("", result)).catch(() => setStatus("error")); }, [applyLoad, load]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setUploadError(null);
    setUploading(true);
    try {
      const formData = new FormData(event.currentTarget);
      const method = editingItem && !editingItem.id.startsWith("starter-") ? "PUT" : "POST";
      const response = await fetch("/api/content/admin/", {
        method,
        credentials: "same-origin",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Upload failed.");
      setEditingItem(null);
      formRef.current?.reset();
      applyLoad("", await load());
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(item: ContentItem) {
    try {
      const response = await fetch("/api/content/admin/", {
        method: "DELETE",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        throw new Error(result.error ?? "Could not delete that item.");
      }
      setItems((current) => current.filter((existing) => existing.id !== item.id));
      if (editingItem?.id === item.id) setEditingItem(null);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Could not delete that item. Please try again.");
    }
  }

  if (!unlocked) {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setStatus("loading");
          load(secret)
            .then((result) => applyLoad(secret, result))
            .catch(() => setStatus("error"));
        }}
        className="max-w-sm rounded-3xl border border-line bg-paper p-6 shadow-card"
      >
        <label className="block text-sm font-semibold text-ink">Admin secret
          <input type="password" value={secret} onChange={(event) => setSecret(event.target.value)} className="mt-2 h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
        </label>
        <Button type="submit" variant="brand" className="mt-4">Unlock</Button>
        {status === "error" ? <p className="mt-3 text-sm text-red-600" role="alert">Incorrect secret, or ADMIN_SECRET is not set in your environment.</p> : null}
      </form>
    );
  }

  const isRedirectSection = section === "testimonials" || section === "references";
  const isPublicWork = section === "publicwork";
  const isRecognitionSection = section === "awards" || section === "publications" || isPublicWork;
  const isPublication = section === "publications" || isPublicWork;
  const starterItems = section === "awards" ? awards : section === "publications" ? publications : section === "publicwork" ? publicWork : [];

  function editStarter(item: (typeof awards)[number] | (typeof publications)[number], selectedSection: "awards" | "publications" | "publicwork") {
    setSection(selectedSection);
    setEditingItem({
      id: `starter-${item.starterKey}`,
      section: selectedSection,
      name: item.name,
      description: item.description,
      tools: null,
      organization: item.organization,
      year: item.year,
      authors: item.authors ?? null,
      source_url: item.sourceUrl ?? null,
      file_name: null,
      image_name: null,
      starter_key: item.starterKey,
      created_at: "",
    });
    setUploadError(null);
  }

  return (
    <div className="grid gap-8">
      <div className="flex justify-end"><Button size="sm" variant="secondary" onClick={async () => { await endAdminSession(); setUnlocked(false); }}>Lock admin</Button></div>
      <div className="rounded-4xl border border-line bg-paper p-6 shadow-card sm:p-8">
        <label className="block text-sm font-semibold text-ink">Where should this appear?
          <select value={section} disabled={Boolean(editingItem)} onChange={(event) => setSection(event.target.value as Section)} className="mt-2 h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:opacity-60">
            {SECTION_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>

        {isRedirectSection ? (
          <div className="mt-5 rounded-2xl border border-dashed border-brand/35 bg-brand/5 p-5 text-sm leading-6 text-muted">
            {section === "testimonials" ? (
              <>Testimonials have their own moderation flow, since visitors submit those directly with a rating.{" "}
                <Link href="/admin/testimonials/" className="inline-flex items-center gap-1 font-semibold text-brand hover:underline">Go to Testimonial moderation <ExternalLink size={13} /></Link>
              </>
            ) : (
              <>Reference letters have their own upload page, built specifically for PDFs.{" "}
                <Link href="/admin/references/" className="inline-flex items-center gap-1 font-semibold text-brand hover:underline">Go to Reference letters <ExternalLink size={13} /></Link>
              </>
            )}
          </div>
        ) : (
          <form key={editingItem?.id ?? `${section}-new`} ref={formRef} onSubmit={handleSubmit} className="mt-5 grid gap-5">
            <input type="hidden" name="section" value={section} />
            {editingItem && !editingItem.id.startsWith("starter-") ? <input type="hidden" name="id" value={editingItem.id} /> : null}
            {editingItem?.starter_key ? <input type="hidden" name="starterKey" value={editingItem.starter_key} /> : null}
            <label className="block text-sm font-semibold text-ink">Name
              <input
                name="name"
                required
                defaultValue={editingItem?.name ?? ""}
                list={section === "skills" ? "skill-options" : undefined}
                placeholder={section === "skills" ? "Pick an existing skill, or type a new one" : isPublication ? "Publication title" : section === "awards" ? "Award title" : "e.g. Agile Scrum Master"}
                className="mt-2 h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
              {section === "skills" ? <datalist id="skill-options">{ALL_SKILL_NAMES.map((skillName) => <option key={skillName} value={skillName} />)}</datalist> : null}
            </label>
            {isRecognitionSection ? (
              <>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-ink">{isPublication ? "Journal / publisher / platform" : isPublicWork ? "Venue / platform" : "Awarding organisation"}
                    <input name="organization" defaultValue={editingItem?.organization ?? ""} placeholder={isPublication ? "e.g. Journal or publisher" : isPublicWork ? "e.g. Conference, podcast or GitHub" : "e.g. Professional association"} className="mt-2 h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20" />
                  </label>
                  <label className="block text-sm font-semibold text-ink">{isPublication || isPublicWork ? "Date" : "Year"}
                    <input name="year" defaultValue={editingItem?.year ?? ""} placeholder={isPublication || isPublicWork ? "e.g. June 2026" : "e.g. 2024"} className="mt-2 h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20" />
                  </label>
                </div>
                {isPublication ? (
                  <label className="block text-sm font-semibold text-ink">Authors and your contribution
                    <input name="authors" defaultValue={editingItem?.authors ?? ""} placeholder="List authors and clarify your contribution" className="mt-2 h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20" />
                  </label>
                ) : null}
                <label className="block text-sm font-semibold text-ink">Official source URL <span className="font-normal text-muted">(optional)</span>
                  <input name="sourceUrl" type="url" defaultValue={editingItem?.source_url ?? ""} placeholder="https://..." className="mt-2 h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20" />
                </label>
              </>
            ) : null}
            <label className="block text-sm font-semibold text-ink">Description
              <textarea name="description" rows={3} defaultValue={editingItem?.description ?? ""} placeholder={isRecognitionSection ? isPublication ? "Summarise the work and its relevance." : "Describe the recognition and why it was awarded." : "A short description of what this is."} className="mt-2 w-full resize-y rounded-2xl border border-line bg-surface px-4 py-3 text-base leading-6 text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20" />
            </label>
            <label className="block text-sm font-semibold text-ink">{isRecognitionSection ? "Topics / keywords" : "Tools used"} <span className="font-normal text-muted">(optional)</span>
              <div className="mt-2"><TagPicker key={editingItem?.id ?? `${section}-new`} name="tools" options={ALL_TOOL_NAMES} initialTags={editingItem?.tools?.split(",").map((tool) => tool.trim()).filter(Boolean)} placeholder="Type or pick a tool used" /></div>
            </label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-line px-4 text-sm font-medium text-muted transition hover:border-brand/40">
                <FileText size={16} /> <span className="truncate">{section === "awards" ? "Certificate / document (optional)" : "Document (optional)"}</span>
                <input type="file" name="file" accept=".pdf,.doc,.docx" className="hidden" />
              </label>
              <label className="flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-line px-4 text-sm font-medium text-muted transition hover:border-brand/40">
                <ImageIcon size={16} /> <span className="truncate">{section === "awards" ? "Award image (previewable)" : "Picture (optional)"}</span>
                <input type="file" name="image" accept=".jpg,.jpeg,.png,.webp" className="hidden" />
              </label>
            </div>
            {editingItem?.file_name || editingItem?.image_name ? (
              <p className="text-xs leading-5 text-muted">
                Current evidence is kept unless you select a replacement:
                {[editingItem.file_name, editingItem.image_name].filter(Boolean).join(" · ")}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-4">
              <Button type="submit" variant="brand" disabled={uploading}>
                {uploading ? <Loader2 size={16} className="animate-spin-slow" /> : editingItem ? <Pencil size={16} /> : <Upload size={16} />} {uploading ? "Saving..." : editingItem ? "Save changes" : "Upload"}
              </Button>
              {editingItem ? <Button type="button" variant="secondary" onClick={() => { setEditingItem(null); setUploadError(null); }}><X size={16} /> Cancel edit</Button> : null}
              {uploadError ? <p className="text-sm text-red-600" role="alert">{uploadError}</p> : null}
            </div>
            {editingItem && !editingItem.id.startsWith("starter-") ? <div className="rounded-2xl border border-line p-4 sm:col-span-2"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold text-ink">Record version history</h3><span className="text-xs text-muted">{revisions.length} saved versions</span></div>{revisions.length ? <div className="mt-3 space-y-2">{revisions.map((revision) => <div key={revision.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface p-3"><div><p className="text-xs font-medium text-ink">{revision.name}</p><p className="mt-1 text-[11px] text-muted">{new Date(revision.created_at).toLocaleString()} · {revision.section}</p></div><Button type="button" size="sm" variant="secondary" disabled={uploading} onClick={() => restoreContentRevision(revision)}>Restore</Button></div>)}</div> : <p className="mt-2 text-xs text-muted">No earlier versions. A snapshot is stored before each update or deletion.</p>}</div> : null}
            <p className="text-xs text-muted sm:col-span-2">PDF/Word up to 10MB, JPG/PNG/WEBP images up to 10MB. Award images appear on the public Awards page and can be opened in a full-size preview.</p>
          </form>
        )}
      </div>

      {!configured ? <p className="rounded-3xl border border-dashed border-line p-8 text-sm text-muted">Supabase environment variables are not set on this deployment yet. See the README.</p> : null}

      {status === "loading" ? <Loader2 className="animate-spin-slow text-brand" /> : null}

      {configured && status === "idle" ? (
        <div>
          {isRecognitionSection ? (
            <section aria-labelledby="starter-content-heading" className="mb-8">
              <h2 id="starter-content-heading" className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Starter content</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Edit a starter card to replace its sample text with verified details. Saving it links the public card to this editable record.</p>
              <div className="mt-4 grid gap-3">
                {starterItems.map((starter) => {
                  const normalizedName = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
                  const saved = items.some((item) => item.starter_key === starter.starterKey
                    || (!starter.isPlaceholder && item.section === section && normalizedName(item.name) === normalizedName(starter.name)));
                  if (saved) return null;
                  return (
                    <div key={starter.starterKey} className="flex items-center gap-4 rounded-2xl border border-dashed border-line bg-paper p-4">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{starter.name}</p>
                        <p className="mt-1 truncate text-xs text-muted">{[starter.organization, starter.year].filter(Boolean).join(" · ")}</p>
                      </div>
                      <Button size="sm" variant="secondary" onClick={() => editStarter(starter, section as "awards" | "publications" | "publicwork")}><Pencil size={14} /> Edit sample</Button>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Everything uploaded so far</p>
          {items.length === 0 ? (
            <p className="mt-4 rounded-3xl border border-dashed border-line p-8 text-sm text-muted">Nothing uploaded yet.</p>
          ) : (
            <div className="mt-4 grid gap-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-4 shadow-card">
                  <span className="shrink-0 rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-semibold text-brand">{SECTION_LABELS[item.section] ?? item.section}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                    {item.description ? <p className="truncate text-xs text-muted">{item.description}</p> : null}
                    {item.organization || item.year ? <p className="mt-1 truncate text-xs text-muted">{[item.organization, item.year].filter(Boolean).join(" · ")}</p> : null}
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => { setSection(item.section as Section); setEditingItem(item); setUploadError(null); }}><Pencil size={14} /> Edit</Button>
                  <Button size="sm" variant="secondary" onClick={() => handleDelete(item)}><Trash2 size={14} /> Delete</Button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
