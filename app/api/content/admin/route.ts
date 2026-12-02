import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkAdminSecret } from "@/lib/admin-auth";
import { contentUploads, isStorageConfigured } from "@/lib/supabase-storage";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";

export const dynamic = "force-dynamic";

const VALID_SECTIONS = ["certificates", "skills", "experience", "awards", "publications", "publicwork"] as const;
const MAX_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_DOCUMENT_EXTENSIONS = new Set([".pdf", ".doc", ".docx"]);
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const STARTER_KEY_PATTERN = /^(awards|publications)-\d+$/;

type StoredContentItem = {
  id: string; section: string; name?: string; description?: string | null; tools?: string | null;
  organization?: string | null; year?: string | null; authors?: string | null; source_url?: string | null;
  file_name: string | null; image_name: string | null; starter_key?: string | null; display_order?: number;
};
const CONTENT_FIELDS = "id,section,name,description,tools,organization,year,authors,source_url,file_name,image_name,starter_key,display_order";
function snapshotPayload(item: StoredContentItem) {
  return Object.fromEntries(Object.entries(item).filter(([key]) => key !== "id"));
}

function sanitiseFileName(name: string) {
  const withoutPath = name.split(/[/\\]/).pop() ?? "file";
  return withoutPath.replace(/[^a-zA-Z0-9.\-_ ]/g, "").trim() || "file";
}

function getFile(value: FormDataEntryValue | null) {
  return value instanceof File && value.size > 0 ? value : null;
}

function validateFiles(file: File | null, image: File | null) {
  if (file) {
    const extension = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
    if (!ALLOWED_DOCUMENT_EXTENSIONS.has(extension)) return "Documents must be PDF, DOC or DOCX files.";
    if (file.size > MAX_SIZE_BYTES) return "Document is larger than 10MB.";
  }
  if (image) {
    if (!ALLOWED_IMAGE_TYPES.has(image.type)) return "Images must be JPG, PNG or WEBP files.";
    if (image.size > MAX_SIZE_BYTES) return "Image is larger than 10MB.";
  }
  return null;
}

async function findStoredItem(id: string) {
  const rows = await supabaseRest.adminSelect(
    "content_items",
    `select=${CONTENT_FIELDS}&id=eq.${encodeURIComponent(id)}&limit=1`,
  ) as StoredContentItem[];
  return rows[0] ?? null;
}

async function deleteStoredFiles(item: StoredContentItem, replaced: { fileName?: string | null; imageName?: string | null } = {}) {
  const files = [
    item.file_name && item.file_name !== replaced.fileName ? item.file_name : null,
    item.image_name && item.image_name !== replaced.imageName ? item.image_name : null,
  ].filter((name): name is string => Boolean(name));
  await Promise.all(files.map((name) => contentUploads.remove(name)));
}

async function removeUploadedOrThrow(names: string[], cause?: unknown) {
  const results = await Promise.allSettled(names.map((name) => contentUploads.remove(name)));
  const cleanupErrors = results.flatMap((result) => result.status === "rejected" ? [result.reason] : []);
  if (cleanupErrors.length) {
    const cleanupMessage = cleanupErrors.map((error) => error instanceof Error ? error.message : String(error)).join("; ");
    const causeMessage = cause instanceof Error ? cause.message : cause ? String(cause) : "";
    throw new Error([causeMessage, `Evidence cleanup failed: ${cleanupMessage}`].filter(Boolean).join(" "));
  }
}

async function uploadFiles(file: File | null, image: File | null) {
  const uploaded: string[] = [];
  try {
    let fileName: string | undefined;
    let imageName: string | undefined;
    if (file) {
      fileName = `${Date.now()}-${randomUUID()}-${sanitiseFileName(file.name)}`;
      await contentUploads.upload(fileName, file);
      uploaded.push(fileName);
    }
    if (image) {
      imageName = `${Date.now()}-${randomUUID()}-${sanitiseFileName(image.name)}`;
      await contentUploads.upload(imageName, image);
      uploaded.push(imageName);
    }
    return { fileName, imageName, uploaded };
  } catch (error) {
    await removeUploadedOrThrow(uploaded, error);
    throw error;
  }
}

export async function GET(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service")) return NextResponse.json({ configured: false, items: [] });

  try {
    const rows = await supabaseRest.adminSelect(
      "content_items",
      "select=id,section,name,description,tools,organization,year,authors,source_url,file_name,image_name,starter_key,created_at&order=created_at.desc",
    );
    const itemId = req.nextUrl.searchParams.get("id");
    const revisions = itemId && UUID_PATTERN.test(itemId)
      ? await supabaseRest.adminSelect("portfolio_content_revisions", `select=id,content_id,section,name,created_at&content_id=eq.${encodeURIComponent(itemId)}&order=created_at.desc&limit=20`)
      : [];
    return NextResponse.json({ configured: true, items: rows, revisions });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

async function saveContent(req: NextRequest, update: boolean) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service")) return NextResponse.json({ error: "Supabase is not configured on this deployment yet." }, { status: 503 });

  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Invalid submission." }, { status: 400 });

  const id = String(formData.get("id") ?? "");
  const section = String(formData.get("section") ?? "");
  const starterKey = String(formData.get("starterKey") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const tools = String(formData.get("tools") ?? "").trim();
  const organization = String(formData.get("organization") ?? "").trim();
  const year = String(formData.get("year") ?? "").trim();
  const authors = String(formData.get("authors") ?? "").trim();
  const sourceUrl = String(formData.get("sourceUrl") ?? "").trim();
  const file = getFile(formData.get("file"));
  const image = getFile(formData.get("image"));

  if (update && !UUID_PATTERN.test(id)) return NextResponse.json({ error: "Invalid content item ID." }, { status: 400 });
  if (!VALID_SECTIONS.includes(section as (typeof VALID_SECTIONS)[number])) {
    return NextResponse.json({ error: "Invalid section." }, { status: 400 });
  }
  if (!name) return NextResponse.json({ error: "Name is required." }, { status: 400 });
  if (starterKey && (!STARTER_KEY_PATTERN.test(starterKey) || !["awards", "publications"].includes(section) || !starterKey.startsWith(`${section}-`))) {
    return NextResponse.json({ error: "Invalid starter content key." }, { status: 400 });
  }
  if (sourceUrl) {
    try {
      const url = new URL(sourceUrl);
      if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
    } catch {
      return NextResponse.json({ error: "Source URL must be a valid HTTP or HTTPS link." }, { status: 400 });
    }
  }

  const fileError = validateFiles(file, image);
  if (fileError) return NextResponse.json({ error: fileError }, { status: 400 });
  if ((file || image) && !isStorageConfigured()) {
    return NextResponse.json({ error: "Storage is not configured on this deployment yet." }, { status: 503 });
  }

  let existing: StoredContentItem | null = null;
  try {
    if (update) {
      existing = await findStoredItem(id);
      if (!existing) return NextResponse.json({ error: "Content item not found." }, { status: 404 });
    } else if (starterKey) {
      const rows = await supabaseRest.adminSelect(
        "content_items",
        `select=${CONTENT_FIELDS}&section=eq.${section}&starter_key=eq.${encodeURIComponent(starterKey)}&limit=1`,
      ) as StoredContentItem[];
      existing = rows[0] ?? null;
    }

    const uploaded = file || image ? await uploadFiles(file, image) : { fileName: undefined, imageName: undefined, uploaded: [] };
    const payload: Record<string, unknown> = {
      section,
      name,
      description: description || null,
      tools: tools || null,
      organization: organization || null,
      year: year || null,
      authors: authors || null,
      source_url: sourceUrl || null,
      ...(starterKey ? { starter_key: starterKey } : {}),
      ...(uploaded.fileName ? { file_name: uploaded.fileName } : {}),
      ...(uploaded.imageName ? { image_name: uploaded.imageName } : {}),
    };

    try {
      if (existing) {
        await supabaseRest.adminInsert("portfolio_content_revisions", { id: randomUUID(), content_id: existing.id, section: existing.section, name: existing.name ?? "Untitled", payload: snapshotPayload(existing) });
        await supabaseRest.adminUpdate("content_items", existing.id, payload);
      } else {
        await supabaseRest.adminInsert("content_items", {
          ...payload,
          file_name: uploaded.fileName ?? null,
          image_name: uploaded.imageName ?? null,
          display_order: 0,
        });
      }
    } catch (error) {
      await removeUploadedOrThrow(uploaded.uploaded, error);
      throw error;
    }

    // Keep replaced evidence objects so earlier record revisions remain restorable.
    // Orphaned assets can be reviewed and cleaned from the private Media Library later.
    return NextResponse.json({ ok: true, id: existing?.id ?? null }, { status: update ? 200 : 201 });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  return saveContent(req, false);
}

export async function PUT(req: NextRequest) {
  return saveContent(req, true);
}

export async function PATCH(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service")) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const body = await req.json().catch(() => null) as { revisionId?: string } | null;
  if (!body?.revisionId || !UUID_PATTERN.test(body.revisionId)) return NextResponse.json({ error: "A valid revision ID is required." }, { status: 400 });
  try {
    const revisions = await supabaseRest.adminSelect("portfolio_content_revisions", `select=id,content_id,section,name,payload&id=eq.${encodeURIComponent(body.revisionId)}&limit=1`) as Array<{ id: string; content_id: string; section: string; name: string; payload: Record<string, unknown> }>;
    const revision = revisions[0]; if (!revision) return NextResponse.json({ error: "Revision not found." }, { status: 404 });
    const current = await findStoredItem(revision.content_id); if (!current) return NextResponse.json({ error: "The original record no longer exists. Restore it by recreating the record from its archived details." }, { status: 409 });
    await supabaseRest.adminInsert("portfolio_content_revisions", { id: randomUUID(), content_id: current.id, section: current.section, name: current.name ?? "Before restore", payload: snapshotPayload(current) });
    await supabaseRest.adminUpdate("content_items", current.id, revision.payload);
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 500 }); }
}

export async function DELETE(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service")) return NextResponse.json({ error: "Supabase is not configured on this deployment yet." }, { status: 503 });
  const body = await req.json().catch(() => null) as { id?: string } | null;
  if (!body?.id || !UUID_PATTERN.test(body.id)) return NextResponse.json({ error: "Invalid content item ID." }, { status: 400 });

  try {
    const item = await findStoredItem(body.id);
    if (!item) return NextResponse.json({ error: "Content item not found." }, { status: 404 });
    await supabaseRest.adminInsert("portfolio_content_revisions", { id: randomUUID(), content_id: item.id, section: item.section, name: item.name ?? "Deleted record", payload: snapshotPayload(item) });
    await supabaseRest.adminDelete("content_items", item.id);
    if (isStorageConfigured()) await deleteStoredFiles(item);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
