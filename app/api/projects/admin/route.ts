import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkAdminSecret } from "@/lib/admin-auth";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";

export const dynamic = "force-dynamic";
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function validPayload(payload: unknown, slug: string, title: string) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return false;
  const value = payload as Record<string, unknown>;
  if (value.slug !== slug || value.title !== title) return false;
  const requiredStrings = ["category", "period", "role", "summary", "problem", "approach", "outcome", "kpi"];
  if (requiredStrings.some((key) => typeof value[key] !== "string" || !(value[key] as string).trim())) return false;
  if (!Array.isArray(value.tools) || !Array.isArray(value.deliverables)) return false;
  if (value.media !== undefined) {
    if (!Array.isArray(value.media)) return false;
    for (const asset of value.media) {
      if (!asset || typeof asset !== "object") return false;
      const url = (asset as Record<string, unknown>).url;
      if (typeof url !== "string") return false;
      if (url.startsWith("/api/projects/media/")) continue;
      try { if (new URL(url).protocol === "https:") continue; } catch { /* rejected below */ }
      return false;
    }
  }
  return true;
}

export async function GET(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service")) return NextResponse.json({ configured: false, items: [] });
  try {
    const items = await supabaseRest.adminSelect("portfolio_projects", "select=id,slug,title,payload,published,updated_at&order=updated_at.desc");
    const projectId = req.nextUrl.searchParams.get("id");
    const revisions = projectId && /^[0-9a-f-]{36}$/i.test(projectId)
      ? await supabaseRest.adminSelect("portfolio_project_revisions", `select=id,project_id,slug,title,payload,published,created_at&project_id=eq.${encodeURIComponent(projectId)}&order=created_at.desc&limit=30`)
      : [];
    return NextResponse.json({ configured: true, items, revisions });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service")) return NextResponse.json({ error: "Supabase service configuration is required." }, { status: 503 });
  const body = await req.json().catch(() => null) as { slug?: string; title?: string; payload?: unknown; published?: boolean } | null;
  if (!body || !body.slug || !SLUG.test(body.slug) || !body.title?.trim() || !validPayload(body.payload, body.slug, body.title.trim())) return NextResponse.json({ error: "A valid slug, title and project JSON object are required." }, { status: 400 });
  try {
    const id = randomUUID();
    await supabaseRest.adminInsert("portfolio_projects", { id, slug: body.slug, title: body.title.trim(), payload: body.payload, published: body.published === true });
    await supabaseRest.adminInsert("portfolio_project_audit", { id: randomUUID(), project_id: id, slug: body.slug, action: "created", published: body.published === true });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 500 }); }
}

export async function PUT(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service")) return NextResponse.json({ error: "Supabase service configuration is required." }, { status: 503 });
  const body = await req.json().catch(() => null) as { id?: string; slug?: string; title?: string; payload?: unknown; published?: boolean } | null;
  if (!body?.id || !body.slug || !SLUG.test(body.slug) || !body.title?.trim() || !validPayload(body.payload, body.slug, body.title.trim())) return NextResponse.json({ error: "A valid record ID, slug, title and project JSON object are required." }, { status: 400 });
  try {
    const currentRows = await supabaseRest.adminSelect("portfolio_projects", `select=id,slug,title,payload,published&id=eq.${encodeURIComponent(body.id)}&limit=1`) as Array<{ id: string; slug: string; title: string; payload: Record<string, unknown>; published: boolean }>;
    const current = currentRows[0];
    if (!current) return NextResponse.json({ error: "Project record not found." }, { status: 404 });
    await supabaseRest.adminInsert("portfolio_project_revisions", { id: randomUUID(), project_id: current.id, slug: current.slug, title: current.title, payload: current.payload, published: current.published });
    await supabaseRest.adminUpdate("portfolio_projects", body.id, { slug: body.slug, title: body.title.trim(), payload: body.payload, published: body.published === true, updated_at: new Date().toISOString() });
    await supabaseRest.adminInsert("portfolio_project_audit", { id: randomUUID(), project_id: current.id, slug: body.slug, action: "updated", published: body.published === true });
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 500 }); }
}

export async function PATCH(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service")) return NextResponse.json({ error: "Supabase service configuration is required." }, { status: 503 });
  const body = await req.json().catch(() => null) as { revisionId?: string } | null;
  if (!body?.revisionId || !/^[0-9a-f-]{36}$/i.test(body.revisionId)) return NextResponse.json({ error: "A valid revision ID is required." }, { status: 400 });
  try {
    const revisions = await supabaseRest.adminSelect("portfolio_project_revisions", `select=id,project_id,slug,title,payload,published&id=eq.${encodeURIComponent(body.revisionId)}&limit=1`) as Array<{ id: string; project_id: string; slug: string; title: string; payload: Record<string, unknown>; published: boolean }>;
    const revision = revisions[0];
    if (!revision) return NextResponse.json({ error: "Revision not found." }, { status: 404 });
    const currentRows = await supabaseRest.adminSelect("portfolio_projects", `select=id,slug,title,payload,published&id=eq.${encodeURIComponent(revision.project_id)}&limit=1`) as Array<{ id: string; slug: string; title: string; payload: Record<string, unknown>; published: boolean }>;
    const current = currentRows[0];
    if (!current) return NextResponse.json({ error: "The project record no longer exists." }, { status: 404 });
    await supabaseRest.adminInsert("portfolio_project_revisions", { id: randomUUID(), project_id: current.id, slug: current.slug, title: current.title, payload: current.payload, published: current.published });
    await supabaseRest.adminUpdate("portfolio_projects", current.id, { slug: revision.slug, title: revision.title, payload: revision.payload, published: revision.published, updated_at: new Date().toISOString() });
    await supabaseRest.adminInsert("portfolio_project_audit", { id: randomUUID(), project_id: current.id, slug: revision.slug, action: "restored", published: revision.published });
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 500 }); }
}

export async function DELETE(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service")) return NextResponse.json({ error: "Supabase service configuration is required." }, { status: 503 });
  const body = await req.json().catch(() => null) as { id?: string } | null;
  if (!body?.id) return NextResponse.json({ error: "A record ID is required." }, { status: 400 });
  try {
    const rows = await supabaseRest.adminSelect("portfolio_projects", `select=id,slug,published&id=eq.${encodeURIComponent(body.id)}&limit=1`) as Array<{ id: string; slug: string; published: boolean }>;
    const row = rows[0];
    if (!row) return NextResponse.json({ error: "Project record not found." }, { status: 404 });
    await supabaseRest.adminDelete("portfolio_projects", body.id);
    await supabaseRest.adminInsert("portfolio_project_audit", { id: randomUUID(), project_id: row.id, slug: row.slug, action: "deleted", published: row.published });
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 500 }); }
}
