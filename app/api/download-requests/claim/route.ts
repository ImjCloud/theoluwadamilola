import { NextRequest, NextResponse } from "next/server";
import { hashDownloadToken, readPrivateDownload } from "@/lib/download-delivery";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") || "";
  if (!/^[A-Za-z0-9_-]{40,100}$/.test(token)) return new NextResponse("This download link is invalid.", { status: 400 });
  if (!isSupabaseConfigured("service")) return new NextResponse("Document delivery is unavailable.", { status: 503 });
  try {
    const hash = hashDownloadToken(token);
    const requests = await supabaseRest.adminSelect("portfolio_download_requests", `select=id,document_id,status,expires_at&token_hash=eq.${hash}&limit=1`) as Array<{id:string;document_id:string;status:string;expires_at:string}>;
    const request = requests[0];
    if (!request) return new NextResponse("This download link is invalid or has already expired.", { status: 404 });
    if (new Date(request.expires_at).getTime() < Date.now()) {
      await supabaseRest.adminUpdate("portfolio_download_requests", request.id, { status: "expired" });
      await supabaseRest.adminInsert("portfolio_download_events", { request_id: request.id, document_id: request.document_id, event_type: "expired", metadata: {} });
      return new NextResponse("This download link has expired. Request a new copy from the downloads page.", { status: 410 });
    }
    const docs = await supabaseRest.adminSelect("portfolio_download_documents", `select=title,file_name,storage_object,mime_type,active&id=eq.${request.document_id}&limit=1`) as Array<{title:string;file_name:string;storage_object:string;mime_type:string;active:boolean}>;
    const doc = docs[0];
    if (!doc?.active) return new NextResponse("This document is no longer available.", { status: 404 });
    const file = await readPrivateDownload(doc.storage_object);
    await supabaseRest.adminUpdate("portfolio_download_requests", request.id, { status: "downloaded", downloaded_at: new Date().toISOString() });
    await supabaseRest.adminInsert("portfolio_download_events", { request_id: request.id, document_id: request.document_id, event_type: "downloaded", metadata: {} });
    const safeName = doc.file_name.replace(/[^\x20-\x7E]/g, "_").replace(/[\r\n"]/g, "_");
    const encodedName = encodeURIComponent(doc.file_name).replace(/\(/g, "%28").replace(/\)/g, "%29");
    return new NextResponse(file.bytes, { headers: {
      "Content-Type": doc.mime_type || file.contentType,
      "Content-Disposition": `attachment; filename="${safeName}"; filename*=UTF-8''${encodedName}`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    } });
  } catch (error) {
    console.error("Portfolio document retrieval failed:", error);
    return new NextResponse("We could not retrieve this document. Please request a new link.", { status: 503 });
  }
}
