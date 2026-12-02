import { NextRequest, NextResponse } from "next/server";
import { checkAdminSecret } from "@/lib/admin-auth";
import { isStorageConfigured, privateEvidence } from "@/lib/supabase-storage";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service") || !isStorageConfigured()) return NextResponse.json({ error: "Private evidence storage is unavailable." }, { status: 503 });
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  try {
    const rows = await supabaseRest.adminSelect("portfolio_evidence", `select=id,storage_object&id=eq.${encodeURIComponent(id)}&limit=1`) as {id:string;storage_object:string|null}[];
    const item = rows[0]; if (!item?.storage_object) return NextResponse.json({ error: "No file is attached." }, { status: 404 });
    await supabaseRest.adminInsert("portfolio_evidence_audit", { evidence_id: id, action: req.nextUrl.searchParams.get("download") === "1" ? "downloaded" : "viewed", actor: "admin-session" });
    const url = await privateEvidence.signedUrl(item.storage_object, 120);
    return NextResponse.redirect(url, { status: 302, headers: { "Cache-Control": "no-store, private", "Referrer-Policy": "no-referrer" } });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 503 }); }
}
