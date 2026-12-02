import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkAdminSecret } from "@/lib/admin-auth";
import { isStorageConfigured, privateEvidence } from "@/lib/supabase-storage";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";
export const dynamic = "force-dynamic";
const MAX_BYTES = 20 * 1024 * 1024;
const TYPES: Record<string, string> = { ".pdf":"application/pdf", ".doc":"application/msword", ".docx":"application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".png":"image/png", ".webp":"image/webp", ".txt":"text/plain", ".csv":"text/csv", ".xlsx":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
function validSignature(ext: string, bytes: Uint8Array) {
  if (ext === ".pdf") return new TextDecoder().decode(bytes.slice(0,5)) === "%PDF-";
  if ([".docx", ".xlsx"].includes(ext)) return bytes[0] === 0x50 && bytes[1] === 0x4b;
  if ([".jpg", ".jpeg"].includes(ext)) return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (ext === ".png") return [0x89,0x50,0x4e,0x47].every((v,i)=>bytes[i]===v);
  if (ext === ".webp") return new TextDecoder().decode(bytes.slice(0,4)) === "RIFF" && new TextDecoder().decode(bytes.slice(8,12)) === "WEBP";
  return true;
}
export async function POST(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service") || !isStorageConfigured()) return NextResponse.json({ error: "Supabase database and private storage must be configured." }, { status: 503 });
  const form = await req.formData().catch(() => null);
  const id = String(form?.get("id") ?? "");
  const file = form?.get("file");
  if (!/^[0-9a-f-]{36}$/i.test(id) || !(file instanceof File) || file.size < 1) return NextResponse.json({ error: "Select an evidence record and file." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Files must be 20MB or smaller." }, { status: 400 });
  const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
  if (!TYPES[ext]) return NextResponse.json({ error: "Supported files: PDF, DOC, DOCX, JPG, PNG, WEBP, TXT, CSV and XLSX." }, { status: 400 });
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!validSignature(ext, bytes)) return NextResponse.json({ error: "The file content does not match its extension." }, { status: 400 });
  try {
    const rows = await supabaseRest.adminSelect("portfolio_evidence", `select=id,storage_object&id=eq.${encodeURIComponent(id)}&limit=1`) as {id:string;storage_object:string|null}[];
    const item = rows[0]; if (!item) return NextResponse.json({ error: "Evidence record not found." }, { status: 404 });
    const object = `${randomUUID()}${ext}`;
    const safeFile = new File([bytes], object, { type: TYPES[ext] });
    await privateEvidence.upload(object, safeFile);
    await supabaseRest.adminUpdate("portfolio_evidence", id, { storage_bucket: "portfolio-private-evidence", storage_object: object, verification_status: "received-not-reviewed", updated_at: new Date().toISOString() });
    await supabaseRest.adminInsert("portfolio_evidence_audit", { evidence_id: id, action: item.storage_object ? "file_replaced" : "file_uploaded", actor: "admin-session", metadata: { extension: ext, size_bytes: file.size } });
    if (item.storage_object && item.storage_object !== object) await privateEvidence.remove(item.storage_object);
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 500 }); }
}
