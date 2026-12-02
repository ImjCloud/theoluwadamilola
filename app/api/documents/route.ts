import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";
import { contentUploads, isStorageConfigured } from "@/lib/supabase-storage";
export const dynamic = "force-dynamic";
const SECTION_LABELS: Record<string,string> = { certificates:"Certificate",skills:"Skill",experience:"Work Experience",awards:"Award",publications:"Publication" };
export async function GET(){
 const documents:Array<{id:string;title:string;description:string;url:string;source:string;kind:"image";createdAt:string}>=[];
 if(isSupabaseConfigured("anon")&&isStorageConfigured()){
  try{const rows=await supabaseRest.select("content_items","select=id,section,name,description,image_name,created_at&image_name=not.is.null&order=created_at.desc") as Array<Record<string,unknown>>;
   for(const row of rows){const name=String(row.image_name||"");if(!name)continue;const url=await contentUploads.signedUrl(name).catch(()=>null);if(url)documents.push({id:`${row.id}-img`,title:String(row.name||"Portfolio image"),description:String(row.description||`Uploaded under ${SECTION_LABELS[String(row.section)]||"Portfolio"}`),url,source:SECTION_LABELS[String(row.section)]||"Upload",kind:"image",createdAt:String(row.created_at||"")});}
  }catch{/* Non-fatal: CMS may not be configured. */}
 }
 return NextResponse.json({documents});
}
