import { randomUUID } from "node:crypto";
import { extname } from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { checkAdminSecret } from "@/lib/admin-auth";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";
import { isStorageConfigured, portfolioDownloads } from "@/lib/supabase-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MIME: Record<string,string> = {
  ".pdf":"application/pdf", ".doc":"application/msword",
  ".docx":"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".pptx":"application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".xlsx":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".txt":"text/plain", ".zip":"application/zip",
};
function signatureValid(ext:string, b:Uint8Array) {
  if (ext === ".pdf") return new TextDecoder().decode(b.slice(0,5)) === "%PDF-";
  if ([".docx",".pptx",".xlsx",".zip"].includes(ext)) return b[0]===0x50 && b[1]===0x4b;
  if (ext === ".doc") return b[0]===0xd0 && b[1]===0xcf;
  if (ext === ".txt") return true;
  return false;
}
function slugify(value:string) { return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0,90) || randomUUID(); }
function titleFromName(name:string) { return name.replace(/\.[^.]+$/, "").replace(/[-_]+/g," ").replace(/\b\w/g,(c)=>c.toUpperCase()); }
export async function GET(req:NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({error:"Unauthorised."},{status:401});
  if (!isSupabaseConfigured("service")) return NextResponse.json({configured:false,documents:[],requests:[],events:[]});
  try {
    const documents = await supabaseRest.adminSelect("portfolio_download_documents","select=id,slug,title,description,file_name,mime_type,file_size,active,created_at&order=created_at.desc") as unknown[];
    const requests = await supabaseRest.adminSelect("portfolio_download_requests","select=id,email,document_id,status,requested_at,email_sent_at,downloaded_at,expires_at&order=requested_at.desc&limit=500") as unknown[];
    const events = await supabaseRest.adminSelect("portfolio_download_events","select=id,document_id,event_type,created_at&order=created_at.desc&limit=1000") as unknown[];
    return NextResponse.json({configured:true,documents,requests,events});
  } catch { return NextResponse.json({error:"Could not load download analytics."},{status:503}); }
}
export async function POST(req:NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({error:"Unauthorised."},{status:401});
  if (!isSupabaseConfigured("service") || !isStorageConfigured()) return NextResponse.json({error:"Supabase database and private storage must be configured."},{status:503});
  const form = await req.formData();
  const files = [...form.getAll("files"), ...form.getAll("file")].filter((value): value is File => value instanceof File && value.size > 0);
  const suppliedTitle = String(form.get("title")||"").trim();
  const description = String(form.get("description")||"").trim();
  if (!files.length || files.length > 20 || files.some(file => file.size > 20*1024*1024)) return NextResponse.json({error:"Choose between 1 and 20 files, each up to 20 MB."},{status:400});
  if (suppliedTitle.length > 120 || description.length > 500) return NextResponse.json({error:"Title or description is too long."},{status:400});
  const imported:string[]=[];
  try {
    for (const file of files) {
      const ext=extname(file.name).toLowerCase(); const mime=MIME[ext];
      if (!mime) throw new Error(`Unsupported file format: ${file.name}`);
      const bytes=new Uint8Array(await file.arrayBuffer());
      if (!signatureValid(ext,bytes)) throw new Error(`File signature does not match: ${file.name}`);
      const object=`${randomUUID()}${ext}`;
      const title=files.length===1 && suppliedTitle ? suppliedTitle : titleFromName(file.name);
      const baseSlug=slugify(title);
      const matching=await supabaseRest.adminSelect("portfolio_download_documents",`select=id&slug=eq.${encodeURIComponent(baseSlug)}&limit=1`) as unknown[];
      const slug=matching.length?`${baseSlug}-${randomUUID().slice(0,6)}`:baseSlug;
      await portfolioDownloads.upload(object,new File([bytes],object,{type:mime}));
      try {
        await supabaseRest.adminInsert("portfolio_download_documents",{title,slug,description, file_name:file.name.replace(/[\r\n\"]/g,"_").slice(0,180),storage_object:object,mime_type:mime,file_size:file.size,active:true});
      } catch(error) { await portfolioDownloads.remove(object).catch(()=>{}); throw error; }
      imported.push(title);
    }
    return NextResponse.json({ok:true,uploaded:imported.length,titles:imported},{status:201});
  } catch(error) {
    console.error("Private portfolio document upload failed:",error);
    return NextResponse.json({error:error instanceof Error?error.message:"The documents could not be saved.",uploaded:imported.length,titles:imported},{status:503});
  }
}
export async function PATCH(req:NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({error:"Unauthorised."},{status:401});
  const body=await req.json().catch(()=>null) as {id?:string;active?:boolean}|null;
  if (!body?.id || !/^[0-9a-f-]{36}$/i.test(body.id) || typeof body.active!=="boolean") return NextResponse.json({error:"Valid document ID and active status required."},{status:400});
  try { await supabaseRest.adminUpdate("portfolio_download_documents",body.id,{active:body.active,updated_at:new Date().toISOString()}); return NextResponse.json({ok:true}); }
  catch { return NextResponse.json({error:"Could not update document."},{status:503}); }
}
