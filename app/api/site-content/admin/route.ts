import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkAdminSecret } from "@/lib/admin-auth";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";

export const dynamic = "force-dynamic";
const KEY = /^[a-z][a-z0-9-]{1,48}$/;
type ContentRow = { id: string; content_key: string; title: string; payload: Record<string, unknown>; published: boolean; updated_at?: string };

function denied() { return NextResponse.json({ error: "Unauthorised." }, { status: 401 }); }
function unavailable() { return NextResponse.json({ error: "Supabase service configuration is required." }, { status: 503 }); }

export async function GET(req: NextRequest) {
  if (!checkAdminSecret(req)) return denied();
  if (!isSupabaseConfigured("service")) return NextResponse.json({ configured: false, items: [], revisions: [] });
  try {
    const key = req.nextUrl.searchParams.get("key");
    const items = await supabaseRest.adminSelect("portfolio_site_content", "select=id,content_key,title,payload,published,updated_at&order=content_key.asc");
    const revisions = key && KEY.test(key)
      ? await supabaseRest.adminSelect("portfolio_site_content_revisions", `select=id,content_id,content_key,payload,published,created_at&content_key=eq.${encodeURIComponent(key)}&order=created_at.desc&limit=30`)
      : [];
    return NextResponse.json({ configured: true, items, revisions });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 503 }); }
}

export async function PUT(req: NextRequest) {
  if (!checkAdminSecret(req)) return denied();
  if (!isSupabaseConfigured("service")) return unavailable();
  const body = await req.json().catch(() => null) as { key?: string; title?: string; payload?: unknown; published?: boolean } | null;
  if (!body?.key || !KEY.test(body.key) || !body.title?.trim() || !body.payload || typeof body.payload !== "object" || Array.isArray(body.payload)) return NextResponse.json({ error: "Provide a valid key, title and JSON object." }, { status: 400 });
  if (JSON.stringify(body.payload).length > 60_000) return NextResponse.json({ error: "Content exceeds the 60KB limit." }, { status: 413 });
  try {
    const rows = await supabaseRest.adminSelect("portfolio_site_content", `select=id,title,payload,published&content_key=eq.${encodeURIComponent(body.key)}&limit=1`) as ContentRow[];
    const old = rows[0];
    if (old) {
      await supabaseRest.adminInsert("portfolio_site_content_revisions", { id: randomUUID(), content_id: old.id, content_key: body.key, title: old.title, payload: old.payload, published: old.published });
      await supabaseRest.adminUpdate("portfolio_site_content", old.id, { title: body.title.trim(), payload: body.payload, published: body.published === true, updated_at: new Date().toISOString() });
    } else await supabaseRest.adminInsert("portfolio_site_content", { id: randomUUID(), content_key: body.key, title: body.title.trim(), payload: body.payload, published: body.published === true });
    await supabaseRest.adminInsert("portfolio_site_content_audit", { id: randomUUID(), content_key: body.key, action: old ? "updated" : "created", published: body.published === true });
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 500 }); }
}

export async function POST(req: NextRequest) {
  if (!checkAdminSecret(req)) return denied();
  if (!isSupabaseConfigured("service")) return unavailable();
  const body = await req.json().catch(() => null) as { revisionId?: string } | null;
  if (!body?.revisionId || !/^[0-9a-f-]{36}$/i.test(body.revisionId)) return NextResponse.json({ error: "A valid revision ID is required." }, { status: 400 });
  try {
    const revisions = await supabaseRest.adminSelect("portfolio_site_content_revisions", `select=id,content_id,content_key,title,payload,published&id=eq.${encodeURIComponent(body.revisionId)}&limit=1`) as (ContentRow & { content_id: string })[];
    const revision = revisions[0];
    if (!revision) return NextResponse.json({ error: "Revision not found." }, { status: 404 });
    const currentRows = await supabaseRest.adminSelect("portfolio_site_content", `select=id,title,payload,published&id=eq.${encodeURIComponent(revision.content_id)}&limit=1`) as ContentRow[];
    const current = currentRows[0];
    if (!current) return NextResponse.json({ error: "The current content record no longer exists." }, { status: 404 });
    await supabaseRest.adminInsert("portfolio_site_content_revisions", { id: randomUUID(), content_id: current.id, content_key: revision.content_key, title: current.title, payload: current.payload, published: current.published });
    await supabaseRest.adminUpdate("portfolio_site_content", current.id, { title: revision.title ?? current.title, payload: revision.payload, published: revision.published, updated_at: new Date().toISOString() });
    await supabaseRest.adminInsert("portfolio_site_content_audit", { id: randomUUID(), content_key: revision.content_key, action: "restored", published: revision.published });
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 500 }); }
}
