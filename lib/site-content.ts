import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";

/** Remove immigration-route references from any legacy CMS copy before it reaches public pages. */
function sanitizePublicContent(value: unknown): unknown {
  if (typeof value === "string") {
    return value
      .split(/(?<=[.!?])\s+/)
      .filter((sentence) => !/\b(global talent|exceptional promise|exceptional talent|immigration|visa route|visa application|if endorsed)\b/i.test(sentence))
      .join(" ")
      .replace(/\s{2,}/g, " ")
      .trim();
  }
  if (Array.isArray(value)) return value.map(sanitizePublicContent);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, sanitizePublicContent(item)]));
  }
  return value;
}

/** Public pages only receive published, sanitised JSON. The service key stays server-side. */
export async function getPublishedSiteContent<T extends Record<string, unknown>>(key: string): Promise<Partial<T>> {
  if (!isSupabaseConfigured("service")) return {};
  try {
    const rows = await supabaseRest.adminSelect("portfolio_site_content", `select=payload&content_key=eq.${encodeURIComponent(key)}&published=eq.true&limit=1`) as { payload?: T }[];
    return (sanitizePublicContent(rows[0]?.payload ?? {}) as Partial<T>);
  } catch {
    // A missing migration or temporary database issue must not take down the portfolio.
    return {};
  }
}
