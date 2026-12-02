import { NextRequest,NextResponse } from "next/server";
import { checkAdminSecret } from "@/lib/admin-auth";
import { isSupabaseConfigured,supabaseRest } from "@/lib/supabase-rest";
export const dynamic="force-dynamic";
function csv(value:unknown){const s=String(value??"");return `"${s.replace(/"/g,'""')}"`;}
export async function GET(req:NextRequest){
 if(!checkAdminSecret(req))return NextResponse.json({error:"Unauthorised."},{status:401});
 if(!isSupabaseConfigured("service"))return NextResponse.json({error:"Supabase is not configured."},{status:503});
 try{
  const rows=await supabaseRest.adminSelect("portfolio_download_requests","select=id,email,document_id,status,requested_at,email_sent_at,downloaded_at,expires_at&order=requested_at.desc&limit=10000") as Array<Record<string,unknown>>;
  const docs=await supabaseRest.adminSelect("portfolio_download_documents","select=id,title") as Array<{id:string;title:string}>;
  const titles=new Map(docs.map(d=>[d.id,d.title]));
  const lines=[["email","document","status","requested_at","email_sent_at","downloaded_at","expires_at"],...rows.map(r=>[r.email,titles.get(String(r.document_id))||"Unknown",r.status,r.requested_at,r.email_sent_at,r.downloaded_at,r.expires_at])];
  return new NextResponse(lines.map(row=>row.map(csv).join(",")).join("\r\n"),{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="portfolio-download-activity.csv"',"Cache-Control":"private, no-store"}});
 }catch{return NextResponse.json({error:"Could not export download activity."},{status:503});}
}
