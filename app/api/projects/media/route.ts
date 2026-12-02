import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkAdminSecret } from "@/lib/admin-auth";
import { contentUploads, isStorageConfigured } from "@/lib/supabase-storage";

export const dynamic = "force-dynamic";
const MAX_BYTES = 15 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]);

async function hasExpectedFileSignature(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const starts = (...signature: number[]) => signature.every((value, index) => bytes[index] === value);
  if (file.type === "image/jpeg") return starts(0xff, 0xd8, 0xff);
  if (file.type === "image/png") return starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
  if (file.type === "image/webp") return starts(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  if (file.type === "application/pdf") return starts(0x25, 0x50, 0x44, 0x46, 0x2d);
  if (file.type === "application/msword") return starts(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1);
  if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return starts(0x50, 0x4b, 0x03, 0x04);
  return false;
}

export async function POST(req: NextRequest) {
  if (!checkAdminSecret(req)) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  if (!isStorageConfigured()) return NextResponse.json({ error: "Supabase private storage is not configured." }, { status: 503 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
  if (!ALLOWED.has(file.type)) return NextResponse.json({ error: "Upload JPG, PNG, WEBP, PDF, DOC or DOCX files only." }, { status: 400 });
  if (!(await hasExpectedFileSignature(file))) return NextResponse.json({ error: "The file content does not match its declared type. Please choose a valid document or image." }, { status: 415 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Files must be 15MB or smaller." }, { status: 400 });
  const extensionByType: Record<string, string> = {
    "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp",
    "application/pdf": ".pdf", "application/msword": ".doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  };
  const name = `project-media-${Date.now()}-${randomUUID()}${extensionByType[file.type]}`;
  try {
    await contentUploads.upload(name, file);
    return NextResponse.json({ url: `/api/projects/media/${encodeURIComponent(name)}`, name: file.name, type: file.type }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 500 }); }
}
