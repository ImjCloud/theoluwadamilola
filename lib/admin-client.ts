export async function startAdminSession(secret: string) {
  const response = await fetch("/api/admin/session/", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error ?? "Admin login failed.");
}

export async function hasAdminSession() {
  const response = await fetch("/api/admin/session/", { credentials: "same-origin", cache: "no-store" });
  return response.ok;
}

export async function endAdminSession() {
  await fetch("/api/admin/session/", { method: "DELETE", credentials: "same-origin" });
}
