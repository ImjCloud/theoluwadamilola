import { NextRequest, NextResponse } from "next/server";
import { checkAdminSecret } from "@/lib/admin-auth";
import { contentUploads, referenceLetters, isStorageConfigured } from "@/lib/supabase-storage";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isStorageConfigured()) return NextResponse.json({ configured: false, assets: [] });
  try {
    const [content, references] = await Promise.all([contentUploads.list(), referenceLetters.list()]);
    const assets = await Promise.all([
      ...content.map(async (item) => ({
        id: `content:${item.name}`, bucket: "content-uploads", name: item.name,
        size: item.metadata?.size ?? null, mimeType: item.metadata?.mimetype ?? null,
        createdAt: item.created_at, updatedAt: item.updated_at,
        url: await contentUploads.signedUrl(item.name, 900),
        removable: item.name.startsWith("project-media-"),
        note: item.name.startsWith("project-media-") ? "Project media — deletion is blocked while a project references it." : "Managed by a profile record; edit or remove it from Profile records.",
      })),
      ...references.map(async (item) => ({
        id: `reference:${item.name}`, bucket: "reference-letters", name: item.name,
        size: item.metadata?.size ?? null, mimeType: item.metadata?.mimetype ?? null,
        createdAt: item.created_at, updatedAt: item.updated_at,
        url: await referenceLetters.signedUrl(item.name, 900), removable: false,
        note: "Managed by Reference letters to preserve its document listing.",
      })),
    ]);
    assets.sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
    return NextResponse.json({ configured: true, assets });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 503 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isStorageConfigured() || !isSupabaseConfigured("service")) return NextResponse.json({ error: "Supabase service and storage configuration are required." }, { status: 503 });
  const body = await req.json().catch(() => null) as { name?: string; bucket?: string } | null;
  const name = body?.name ?? "";
  if (body?.bucket !== "content-uploads" || !/^project-media-[a-zA-Z0-9-]+\.(jpg|png|webp|pdf|doc|docx)$/i.test(name)) {
    return NextResponse.json({ error: "Only project media assets can be removed here. Profile evidence and reference letters must be managed from their record editors." }, { status: 400 });
  }
  try {
    const [projects, revisions, siteContent] = await Promise.all([
      supabaseRest.adminSelect("portfolio_projects", "select=id,payload") as Promise<Array<{ id: string; payload: Record<string, unknown> }>>,
      supabaseRest.adminSelect("portfolio_project_revisions", "select=id,payload") as Promise<Array<{ id: string; payload: Record<string, unknown> }>>,
      supabaseRest.adminSelect("portfolio_site_content", "select=id,payload") as Promise<Array<{ id: string; payload: Record<string, unknown> }>>,
    ]);
    const referenced = [...projects, ...revisions, ...siteContent].some((record) => JSON.stringify(record.payload ?? {}).includes(name));
    if (referenced) return NextResponse.json({ error: "This file is still referenced by a current project, saved project version or site content. Replace or remove those references first." }, { status: 409 });
    await contentUploads.remove(name);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 503 });
  }
}
