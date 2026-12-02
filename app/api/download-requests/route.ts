import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashDownloadToken, sendDownloadEmail } from "@/lib/download-delivery";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONSENT_VERSION = "portfolio-download-consent-v1";

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured("service")) return NextResponse.json({ error: "Document delivery is not configured yet." }, { status: 503 });
  const body = await req.json().catch(() => null) as { email?: unknown; documentId?: unknown; consent?: unknown; website?: unknown } | null;
  if (!body || typeof body.email !== "string" || typeof body.documentId !== "string") return NextResponse.json({ error: "Enter a valid email address and select a document." }, { status: 400 });
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });
  const email = body.email.trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (body.consent !== true) return NextResponse.json({ error: "Please confirm the email-delivery and privacy notice." }, { status: 400 });
  if (!/^[0-9a-f-]{36}$/i.test(body.documentId)) return NextResponse.json({ error: "Select a valid document." }, { status: 400 });

  try {
    const docs = await supabaseRest.adminSelect("portfolio_download_documents", `select=id,title,active&id=eq.${encodeURIComponent(body.documentId)}&active=eq.true&limit=1`) as Array<{id:string;title:string;active:boolean}>;
    const doc = docs[0];
    if (!doc) return NextResponse.json({ error: "That document is not currently available." }, { status: 404 });

    const now = new Date();
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip")?.trim() || "";
    const ipHash = ip ? createHash("sha256").update(`${process.env.ADMIN_SECRET || "portfolio"}:${ip}`).digest("hex") : "";
    const allowed = await supabaseRest.adminRpc("portfolio_consume_download_limit", { p_email: email, p_ip_hash: ipHash || null, p_max_requests: 5, p_window_seconds: 3600 });
    if (allowed !== true) return NextResponse.json({ error: "Request limit reached. Try again in an hour." }, { status: 429 });

    const token = randomBytes(32).toString("base64url");
    const tokenHash = hashDownloadToken(token);
    const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    await supabaseRest.adminInsert("portfolio_download_requests", {
      document_id: doc.id, email, token_hash: tokenHash, ip_hash: ipHash, status: "queued",
      expires_at: expiresAt, consent_version: CONSENT_VERSION,
      user_agent: req.headers.get("user-agent")?.slice(0, 500) ?? null,
    });
    const rows = await supabaseRest.adminSelect("portfolio_download_requests", `select=id&token_hash=eq.${tokenHash}&limit=1`) as Array<{id:string}>;
    const requestId = rows[0]?.id;
    if (!requestId) throw new Error("Could not create the delivery record.");
    await supabaseRest.adminInsert("portfolio_download_events", { request_id: requestId, document_id: doc.id, event_type: "requested", metadata: { consent_version: CONSENT_VERSION } });

    const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "";
    const baseUrl = (!configuredUrl || /YOUR-|example\.com/i.test(configuredUrl) ? req.nextUrl.origin : configuredUrl).replace(/\/$/, "");
    try {
      await sendDownloadEmail({ email, title: doc.title, url: `${baseUrl}/api/download-requests/claim?token=${encodeURIComponent(token)}` });
      await supabaseRest.adminUpdate("portfolio_download_requests", requestId, { status: "sent", email_sent_at: new Date().toISOString() });
      await supabaseRest.adminInsert("portfolio_download_events", { request_id: requestId, document_id: doc.id, event_type: "email_sent", metadata: {} });
    } catch (error) {
      await supabaseRest.adminUpdate("portfolio_download_requests", requestId, { status: "failed" });
      await supabaseRest.adminInsert("portfolio_download_events", { request_id: requestId, document_id: doc.id, event_type: "email_failed", metadata: { reason: error instanceof Error ? error.message.slice(0, 180) : "provider_error" } });
      throw error;
    }
    return NextResponse.json({ ok: true, message: "Check your inbox. Your secure download link has been sent." });
  } catch (error) {
    console.error("Portfolio document request failed:", error);
    return NextResponse.json({ error: "We could not send the document right now. Please try again later." }, { status: 503 });
  }
}
