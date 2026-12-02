import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";
import { contentUploads, isStorageConfigured } from "@/lib/supabase-storage";

export const dynamic = "force-dynamic";

const VALID_SECTIONS = ["certificates", "skills", "experience", "awards", "publications", "publicwork"] as const;

export async function GET(req: NextRequest) {
  const section = req.nextUrl.searchParams.get("section");
  if (!section || !VALID_SECTIONS.includes(section as (typeof VALID_SECTIONS)[number])) {
    return NextResponse.json({ error: "Missing or invalid section." }, { status: 400 });
  }

  if (!isSupabaseConfigured("anon")) {
    return NextResponse.json({ configured: false, items: [] });
  }

  try {
    const rows = await supabaseRest.select(
      "content_items",
      `select=id,name,description,tools,organization,year,authors,source_url,file_name,image_name,starter_key,created_at&section=eq.${section}&order=display_order.asc,created_at.desc`,
    );

    const items = await Promise.all(
      (rows as Array<Record<string, unknown>>).map(async (row) => ({
        id: row.id,
        name: row.name,
        description: row.description,
        tools: row.tools,
        organization: row.organization,
        year: row.year,
        authors: row.authors,
        sourceUrl: row.source_url,
        starterKey: row.starter_key,
        createdAt: row.created_at,
        fileUrl: null,
        fileName: row.file_name,
        imageUrl: row.image_name && isStorageConfigured() ? await contentUploads.signedUrl(row.image_name as string) : null,
      })),
    );

    return NextResponse.json({ configured: true, items });
  } catch (error) {
    return NextResponse.json({ configured: true, items: [], error: (error as Error).message }, { status: 500 });
  }
}
