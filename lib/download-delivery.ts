import { createHash } from "node:crypto";

function credentials() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key || /YOUR_|REPLACE_|PLACEHOLDER|EXAMPLE/i.test(url + key)) return null;
  return { url: url.replace(/\/$/, ""), key };
}

export function hashDownloadToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function sendDownloadEmail(input: { email: string; title: string; url: string }) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.DOWNLOAD_EMAIL_FROM?.trim();
  if (!apiKey || !from) throw new Error("Email delivery is not configured. Set RESEND_API_KEY and DOWNLOAD_EMAIL_FROM.");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [input.email],
      subject: `Your requested document: ${input.title}`,
      html: `<p>You requested <strong>${escapeHtml(input.title)}</strong> from the portfolio website.</p><p><a href="${input.url}">Download your document</a></p><p>This private link expires in 7 days. If you did not request this document, you can ignore this email.</p>`,
      text: `You requested ${input.title} from the portfolio website.\n\nDownload: ${input.url}\n\nThis private link expires in 7 days. If you did not request this document, ignore this email.`,
    }),
  });
  if (!response.ok) throw new Error(`Email provider rejected the message (${response.status}).`);
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

export async function readPrivateDownload(objectName: string) {
  const creds = credentials();
  if (!creds) throw new Error("Private Supabase storage is not configured.");
  const response = await fetch(`${creds.url}/storage/v1/object/portfolio-downloads/${objectName.split("/").map(encodeURIComponent).join("/")}`, {
    headers: { apikey: creds.key, Authorization: `Bearer ${creds.key}` },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Private document retrieval failed (${response.status}).`);
  return { bytes: await response.arrayBuffer(), contentType: response.headers.get("content-type") || "application/octet-stream" };
}
