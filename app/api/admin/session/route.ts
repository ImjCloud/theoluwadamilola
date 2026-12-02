import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, ADMIN_SESSION_MAX_AGE, createAdminSessionToken, isSameOriginRequest, isValidAdminSession, verifyAdminPassword } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
const attempts = new Map<string, { count: number; resetAt: number }>();
const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const, path: "/", maxAge: ADMIN_SESSION_MAX_AGE };

export async function GET(req: NextRequest) {
  const valid = isValidAdminSession(req.cookies.get(ADMIN_SESSION_COOKIE)?.value);
  return NextResponse.json({ authenticated: valid }, { status: valid ? 200 : 401 });
}

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const clientKey = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const attempt = attempts.get(clientKey);
  if (attempt && attempt.resetAt <= now) attempts.delete(clientKey);
  if (attempt && attempt.resetAt > now && attempt.count >= 5) return NextResponse.json({ error: "Too many login attempts. Try again in 15 minutes." }, { status: 429 });
  if (!process.env.ADMIN_SECRET) return NextResponse.json({ error: "Admin authentication is not configured." }, { status: 503 });
  const body = await req.json().catch(() => null) as { secret?: string } | null;
  if (!verifyAdminPassword(body?.secret ?? "")) {
    const current = attempts.get(clientKey);
    attempts.set(clientKey, current && current.resetAt > now ? { count: current.count + 1, resetAt: current.resetAt } : { count: 1, resetAt: now + 15 * 60 * 1000 });
    return NextResponse.json({ error: "Incorrect admin secret." }, { status: 401 });
  }
  attempts.delete(clientKey);
  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, createAdminSessionToken(), cookieOptions);
  return response;
}

export async function DELETE(req: NextRequest) {
  if (!isSameOriginRequest(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
  return response;
}
