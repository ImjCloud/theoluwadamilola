import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";
import { checkAdminSecret } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isSupabaseConfigured("service")) return NextResponse.json({ configured: false, testimonials: [] });

  try {
    const rows = await supabaseRest.adminSelect(
      "testimonials",
      "select=id,name,role,company,linkedin_url,rating,recommendation,email,created_at&approved=eq.false&order=created_at.desc",
    );
    return NextResponse.json({ configured: true, testimonials: rows });
  } catch (error) {
    return NextResponse.json({ configured: true, testimonials: [], error: (error as Error).message }, { status: 500 });
  }
}
