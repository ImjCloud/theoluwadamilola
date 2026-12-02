import { NextRequest, NextResponse } from "next/server";
import { contentUploads, isStorageConfigured } from "@/lib/supabase-storage";

export const dynamic = "force-dynamic";
export async function GET(_req: NextRequest, context: { params: Promise<{ name: string }> }) {
  if (!isStorageConfigured()) return new NextResponse("Media storage is not configured.", { status: 503 });
  const { name } = await context.params;
  const decoded = decodeURIComponent(name);
  if (!decoded.startsWith("project-media-") || decoded.includes("..") || decoded.includes("\\")) return new NextResponse("Not found.", { status: 404 });
  if (/\.(pdf|doc|docx|pptx|xlsx|txt|zip)$/i.test(decoded)) return NextResponse.redirect(new URL("/downloads/#gated-documents", _req.nextUrl.origin));
  try {
    const url = await contentUploads.signedUrl(decoded, 3600);
    return NextResponse.redirect(url, { status: 302 });
  } catch { return new NextResponse("Media unavailable.", { status: 404 }); }
}
