import { NextRequest, NextResponse } from "next/server";
import { isStorageConfigured, referenceLetters } from "@/lib/supabase-storage";
import { checkAdminSecret } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

function sanitiseFileName(name: string) {
  const withoutPath = name.split(/[/\\]/).pop() ?? "file";
  return withoutPath.replace(/[^a-zA-Z0-9.\-_ ]/g, "").trim() || "file";
}

export async function POST(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isStorageConfigured()) return NextResponse.json({ error: "Storage is not configured on this deployment yet." }, { status: 503 });

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file received." }, { status: 400 });
  }
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Only PDF, JPG, PNG or WEBP files are accepted." }, { status: 400 });
  }
  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: "File is larger than 10MB." }, { status: 400 });
  }

  const fileName = `${Date.now()}-${sanitiseFileName(file.name)}`;

  try {
    await referenceLetters.upload(fileName, file);
    return NextResponse.json({ ok: true, fileName });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { fileName?: string } | null;
  if (!body?.fileName) return NextResponse.json({ error: "Missing fileName." }, { status: 400 });

  try {
    await referenceLetters.remove(body.fileName);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
