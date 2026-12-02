import { randomUUID } from "node:crypto";
import { extname } from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { checkAdminSecret } from "@/lib/admin-auth";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";
import { contentUploads, isStorageConfigured, portfolioDownloads, referenceLetters } from "@/lib/supabase-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MIME_EXT: Record<string,string> = { "application/pdf":".pdf", "application/msword":".doc", "application/vnd.openxmlformats-officedocument.wordprocessingml.document":".docx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":".xlsx", "application/vnd.openxmlformats-officedocument.presentationml.presentation":".pptx", "text/plain":".txt", "application/zip":".zip" };
const EXT_MIME: Record<string,string> = Object.fromEntries(Object.entries(MIME_EXT).map(([mime,ext])=>[ext,mime]));
function slugify(value:string){return value.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,90)||randomUUID();}
export async function POST(req:NextRequest){
 if(!checkAdminSecret(req))return NextResponse.json({error:"Unauthorised."},{status:401});
 if(!isSupabaseConfigured("service")||!isStorageConfigured())return NextResponse.json({error:"Supabase database and private storage must be configured."},{status:503});
 const imported:string[]=[];const skipped:string[]=[];const errors:string[]=[];
 async function copy(sourceBucket:string,sourceObject:string,title:string,description:string,download:()=>Promise<{bytes:ArrayBuffer;contentType:string}>){
  const existing=await supabaseRest.adminSelect("portfolio_download_documents",`select=id&source_bucket=eq.${encodeURIComponent(sourceBucket)}&source_object=eq.${encodeURIComponent(sourceObject)}&limit=1`) as unknown[];
  if(existing.length){skipped.push(title);return;}
  const file=await download();const rawMime=file.contentType.split(";")[0]||"application/octet-stream";const ext=MIME_EXT[rawMime]||extname(sourceObject).toLowerCase();
  if(!Object.values(MIME_EXT).includes(ext)) { skipped.push(title); return; }
  const mime=MIME_EXT[rawMime]?rawMime:(EXT_MIME[ext]||"application/octet-stream");
  const object=`legacy/${randomUUID()}${ext}`;
  const baseSlug=slugify(title);const slug=`${baseSlug}-${randomUUID().slice(0,6)}`;
  await portfolioDownloads.upload(object,new File([file.bytes],object,{type:mime}));
  try{await supabaseRest.adminInsert("portfolio_download_documents",{title,slug,description,file_name:sourceObject.split("/").pop()||title,storage_object:object,source_bucket:sourceBucket,source_object:sourceObject,mime_type:mime,file_size:file.bytes.byteLength,active:true});imported.push(title);}
  catch(error){await portfolioDownloads.remove(object).catch(()=>{});throw error;}
 }
 try{
  try {
   const rows=await supabaseRest.adminSelect("content_items","select=section,name,description,file_name&file_name=not.is.null") as Array<Record<string,unknown>>;
   for(const row of rows){const object=String(row.file_name||"");if(!object)continue;try{await copy("content-uploads",object,String(row.name||"Portfolio document"),String(row.description||"Uploaded portfolio document"),()=>contentUploads.download(object));}catch(e){errors.push(`${String(row.name||object)}: ${e instanceof Error?e.message:"copy failed"}`);}}
  } catch(error) { errors.push(`CMS documents: ${error instanceof Error?error.message:"source unavailable"}`); }
  try {
   const letters=await referenceLetters.list();
   for(const letter of letters){if(!/\.(pdf|doc|docx|pptx|xlsx|txt|zip)$/i.test(letter.name))continue;const title=letter.name.replace(/^\d+-/,"").replace(/\.[^.]+$/," ").replace(/[-_]+/g," ").trim();try{await copy("reference-letters",letter.name,title,"Professional reference document",()=>referenceLetters.download(letter.name));}catch(e){errors.push(`${title}: ${e instanceof Error?e.message:"copy failed"}`);}}
  } catch(error) { errors.push(`Reference letters: ${error instanceof Error?error.message:"source unavailable"}`); }
  try {
   const objects=await contentUploads.list();
   for(const object of objects){if(!object.name.startsWith("project-media-")||!/\.(pdf|doc|docx|pptx|xlsx|txt|zip)$/i.test(object.name))continue;const title=object.name.replace(/^project-media-/,"").replace(/\.[^.]+$/," ").replace(/[-_]+/g," ").trim()||"Project supporting document";try{await copy("content-uploads",object.name,title,"Project supporting document",()=>contentUploads.download(object.name));}catch(e){errors.push(`${title}: ${e instanceof Error?e.message:"copy failed"}`);}}
  } catch(error) { errors.push(`Project supporting files: ${error instanceof Error?error.message:"source unavailable"}`); }
  return NextResponse.json({ok:true,imported,skipped,errors});
 }catch(error){console.error("Legacy document migration failed:",error);return NextResponse.json({error:error instanceof Error?error.message:"Migration failed.",imported,skipped,errors},{status:503});}
}
