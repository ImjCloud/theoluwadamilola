import { NextRequest, NextResponse } from "next/server";
import { checkAdminSecret } from "@/lib/admin-auth";
import { isStorageConfigured, privateEvidence } from "@/lib/supabase-storage";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";

export const dynamic = "force-dynamic";
const TYPES = new Set(["certificate","attestation","recommendation","acceptance","email","screenshot","report","usage_record","test_record","process_artefact","publication","other"]);
const STATUSES = new Set(["owner-confirmed","received-not-reviewed","inspected","corroborated","rejected","superseded"]);
const CONFIDENTIALITY = new Set(["public-approved","anonymised","confidential","restricted"]);
const FIELDS = "id,evidence_code,project_slug,claim_title,evidence_type,source_title,source_date,received_date,owner_or_attestor,attestor_role_or_relationship,contribution_scope,verification_status,confidentiality,public_summary,review_notes,created_at,updated_at,storage_bucket";
function audit(evidenceId: string | null, action: string, metadata: Record<string, unknown> = {}) {
  return supabaseRest.adminInsert("portfolio_evidence_audit", { evidence_id: evidenceId, action, actor: "admin-session", metadata });
}

export async function GET(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service")) return NextResponse.json({ configured: false, items: [] });
  try {
    const q = req.nextUrl.searchParams.get("q")?.trim();
    const project = req.nextUrl.searchParams.get("project")?.trim();
    const status = req.nextUrl.searchParams.get("status")?.trim();
    const filters = [q ? `or=(evidence_code.ilike.*${encodeURIComponent(q)}*,claim_title.ilike.*${encodeURIComponent(q)}*,source_title.ilike.*${encodeURIComponent(q)}*)` : "", project ? `project_slug=eq.${encodeURIComponent(project)}` : "", status && STATUSES.has(status) ? `verification_status=eq.${status}` : ""].filter(Boolean).join("&");
    const items = await supabaseRest.adminSelect("portfolio_evidence", `select=${FIELDS}&${filters ? `${filters}&` : ""}order=updated_at.desc`) as unknown[];
    return NextResponse.json({ configured: true, items });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 503 }); }
}

export async function POST(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service")) return NextResponse.json({ error: "Supabase service configuration is required." }, { status: 503 });
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid record." }, { status: 400 });
  const evidenceCode = String(body.evidence_code ?? "").trim().toUpperCase();
  const claimTitle = String(body.claim_title ?? "").trim();
  const sourceTitle = String(body.source_title ?? "").trim();
  const evidenceType = String(body.evidence_type ?? "other");
  const verification = String(body.verification_status ?? "owner-confirmed");
  const confidentiality = String(body.confidentiality ?? "confidential");
  if (!/^[A-Z0-9][A-Z0-9-]{2,63}$/.test(evidenceCode) || !claimTitle || !sourceTitle || !TYPES.has(evidenceType) || !STATUSES.has(verification) || !CONFIDENTIALITY.has(confidentiality)) return NextResponse.json({ error: "Evidence code, claim, source title or classification is invalid." }, { status: 400 });
  const payload = {
    evidence_code: evidenceCode, project_slug: body.project_slug ? String(body.project_slug).trim() : null,
    claim_title: claimTitle, evidence_type: evidenceType, source_title: sourceTitle,
    source_date: body.source_date || null, owner_or_attestor: body.owner_or_attestor || null,
    attestor_role_or_relationship: body.attestor_role_or_relationship || null,
    contribution_scope: body.contribution_scope || null, verification_status: verification,
    confidentiality, public_summary: confidentiality === "public-approved" ? (body.public_summary || null) : null,
    review_notes: body.review_notes || null,
  };
  try {
    const result = await supabaseRest.adminInsert("portfolio_evidence", payload);
    void result;
    const rows = await supabaseRest.adminSelect("portfolio_evidence", `select=id&evidence_code=eq.${encodeURIComponent(evidenceCode)}&limit=1`) as {id:string}[];
    const id = rows[0]?.id ?? null;
    if (id) await audit(id, "created", { evidence_code: evidenceCode, confidentiality });
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 500 }); }
}

export async function PATCH(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service")) return NextResponse.json({ error: "Supabase service configuration is required." }, { status: 503 });
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const id = String(body?.id ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id) || !body) return NextResponse.json({ error: "Valid evidence ID is required." }, { status: 400 });
  const confidentiality = String(body.confidentiality ?? "confidential");
  const verification = String(body.verification_status ?? "owner-confirmed");
  if (!CONFIDENTIALITY.has(confidentiality) || !STATUSES.has(verification)) return NextResponse.json({ error: "Invalid classification." }, { status: 400 });
  try {
    await supabaseRest.adminUpdate("portfolio_evidence", id, { verification_status: verification, confidentiality, review_notes: body.review_notes ?? null, public_summary: confidentiality === "public-approved" ? body.public_summary ?? null : null, updated_at: new Date().toISOString() });
    await audit(id, "updated", { verification_status: verification, confidentiality });
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 500 }); }
}

export async function DELETE(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  const body = await req.json().catch(() => null) as { id?: string; confirm?: boolean } | null;
  if (!body?.confirm || !body.id || !/^[0-9a-f-]{36}$/i.test(body.id)) return NextResponse.json({ error: "Explicit confirmation and a valid ID are required." }, { status: 400 });
  try {
    const rows = await supabaseRest.adminSelect("portfolio_evidence", `select=id,storage_object&id=eq.${encodeURIComponent(body.id)}&limit=1`) as {id:string;storage_object:string|null}[];
    const item = rows[0]; if (!item) return NextResponse.json({ error: "Evidence record not found." }, { status: 404 });
    if (item.storage_object && isStorageConfigured()) await privateEvidence.remove(item.storage_object);
    await audit(item.id, "deleted");
    await supabaseRest.adminDelete("portfolio_evidence", item.id);
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 500 }); }
}

