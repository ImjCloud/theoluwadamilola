import { projects, type Project } from "@/data/projects";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase-rest";

/**
 * Project content is read server-side with the service role so unpublished
 * overrides can hide/update starter records without exposing draft JSON to
 * anonymous clients. The service key never leaves this server module.
 */
export async function getPublishedProjects(): Promise<Project[]> {
  if (!isSupabaseConfigured("service")) return projects;
  try {
    const rows = await supabaseRest.adminSelect("portfolio_projects", "select=slug,payload,published&order=updated_at.desc") as { slug: string; payload: Project; published: boolean }[];
    const overrides = new Map(rows.map((row) => [row.slug, row]));
    const base = projects.flatMap((item) => {
      const override = overrides.get(item.slug);
      if (!override) return [item];
      return override.published ? [override.payload] : [];
    });
    const known = new Set(projects.map((item) => item.slug));
    const additions = rows.filter((row) => row.published && !known.has(row.slug)).map((row) => row.payload);
    return [...base, ...additions];
  } catch {
    return projects;
  }
}
