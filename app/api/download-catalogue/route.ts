import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";
export const dynamic="force-dynamic";
export async function GET(){
 if(!isSupabaseConfigured("service"))return NextResponse.json({documents:[]});
 try{
  const documents=await supabaseRest.adminSelect("portfolio_download_documents","select=id,slug,title,description,file_size&active=eq.true&order=title.asc") as Array<{id:string;title:string;description:string;file_size:number}>;
  return NextResponse.json({documents},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({documents:[]},{headers:{"Cache-Control":"no-store"}});}
}
