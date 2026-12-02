
// Minimal server-side Supabase REST client built on plain fetch.
// Uses Supabase's newer Publishable and Secret API keys.
// Legacy anon and service_role environment variables remain supported.
//
// All functions here must only ever be called from server code (API routes),
// never imported into a "use client" component. Secret keys must never
// reach the browser.

type SupabaseCreds = { url: string; key: string };

function getCreds(role: "anon" | "service"): SupabaseCreds | null {
  const url = process.env.SUPABASE_URL?.trim();

  const rawKey =
    role === "service"
      ? process.env.SUPABASE_SECRET_KEY?.trim() ||
        process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
      : process.env.SUPABASE_PUBLISHABLE_KEY?.trim() ||
        process.env.SUPABASE_ANON_KEY?.trim();

  const key = rawKey?.trim();

  const isPlaceholder = (value: string) =>
    /YOUR_|REPLACE_|PLACEHOLDER|EXAMPLE/i.test(value);

  if (!url || !key || isPlaceholder(url) || isPlaceholder(key)) {
    return null;
  }

  return { url: url.replace(/\/$/, ""), key };
}

export function isSupabaseConfigured(
  role: "anon" | "service" = "anon"
) {
  return getCreds(role) !== null;
}

async function request(
  role: "anon" | "service",
  path: string,
  init: RequestInit = {}
) {
  const creds = getCreds(role);

  if (!creds) {
    throw new Error("Supabase is not configured on this deployment yet.");
  }

  const response = await fetch(`${creds.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: creds.key,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(
      `Supabase request failed (${response.status}): ${text}`
    );
  }

  const text = await response.text();

  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const supabaseRest = {
  /** Public RPC using the publishable key and database permissions. */
  rpc: (fnName: string, payload: Record<string, unknown> = {}) =>
    request("anon", `rpc/${fnName}`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  /** Public read, restricted by the table's row-level security policy. */
  select: (table: string, query: string) =>
    request("anon", `${table}?${query}`, { method: "GET" }),

  /** Public insert, restricted by the table's row-level security policy. */
  insert: (table: string, payload: Record<string, unknown>) =>
    request("anon", table, {
      method: "POST",
      body: JSON.stringify(payload),
      headers: { Prefer: "return=minimal" },
    }),

  /** Admin-only RPC using the secret key. Never call from client code. */
  adminRpc: (fnName: string, payload: Record<string, unknown> = {}) =>
    request("service", `rpc/${fnName}`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  /** Admin-only insert using the secret key. Never call from client code. */
  adminInsert: (table: string, payload: Record<string, unknown>) =>
    request("service", table, {
      method: "POST",
      body: JSON.stringify(payload),
      headers: { Prefer: "return=minimal" },
    }),

  /** Admin-only read using the secret key. Never call from client code. */
  adminSelect: (table: string, query: string) =>
    request("service", `${table}?${query}`, { method: "GET" }),

  /** Admin-only update using the secret key. Never call from client code. */
  adminUpdate: (table: string, id: string, payload: Record<string, unknown>) =>
    request("service", `${table}?id=eq.${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  /** Admin-only delete using the secret key. Never call from client code. */
  adminDelete: (table: string, id: string) =>
    request("service", `${table}?id=eq.${id}`, {
      method: "DELETE",
    }),
};
