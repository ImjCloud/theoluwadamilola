import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE = "portfolio_admin_session";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8;

function signature(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function verifyAdminPassword(provided: string) {
  const expected = process.env.ADMIN_SECRET;
  return Boolean(expected && provided && safeEqual(provided, expected));
}

export function createAdminSessionToken() {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) throw new Error("ADMIN_SECRET is not configured.");
  const issuedAt = Math.floor(Date.now() / 1000).toString();
  return `${issuedAt}.${signature(issuedAt, secret)}`;
}

export function isValidAdminSession(token?: string | null) {
  const secret = process.env.ADMIN_SECRET;
  if (!secret || !token) return false;
  const [issuedAt, suppliedSignature, extra] = token.split(".");
  if (!issuedAt || !suppliedSignature || extra) return false;
  const timestamp = Number(issuedAt);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(timestamp) || timestamp > now + 60 || now - timestamp > ADMIN_SESSION_MAX_AGE) return false;
  return safeEqual(suppliedSignature, signature(issuedAt, secret));
}

export function isSameOriginRequest(req: NextRequest) {
  const originHeader = req.headers.get("origin");
  if (!originHeader) return false;
  try {
    const origin = new URL(originHeader);
    const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const expectedHost = forwardedHost || req.headers.get("host") || req.nextUrl.host;
    const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const expectedProtocol = forwardedProto ? `${forwardedProto}:` : req.nextUrl.protocol;
    return origin.host.toLowerCase() === expectedHost.toLowerCase() && origin.protocol === expectedProtocol;
  } catch { return false; }
}

export function checkAdminSecret(req: NextRequest) {
  if (req.method !== "GET" && req.method !== "HEAD" && !isSameOriginRequest(req)) return false;
  return isValidAdminSession(req.cookies.get(ADMIN_SESSION_COOKIE)?.value);
}
