import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { DynamicContentList } from "@/components/dynamic-content-list";
import { supabaseRest, isSupabaseConfigured } from "@/lib/supabase-rest";

export const revalidate = 300;

/** Stay out of search results until at least one entry has been published. */
export async function generateMetadata(): Promise<Metadata> {
  let hasItems = false;
  try {
    if (isSupabaseConfigured("anon")) {
      const rows = (await supabaseRest.select("content_items", "select=id&section=eq.publicwork&limit=1")) as unknown[];
      hasItems = rows.length > 0;
    }
  } catch {
    hasItems = false;
  }
  return {
    title: "Public work",
    description: "Talks, writing, open-source work and community contribution by Oluwadamilola John Joseph.",
    robots: { index: hasItems, follow: true },
  };
}

export default function PublicWorkPage() {
  return (
    <>
      <PageHero eyebrow="Public work" title="Work shared beyond the project team." description="Talks, writing, open-source contributions and community leadership, each linked to a source or supporting document." />
      <section className="section container">
        <DynamicContentList section="publicwork" />
      </section>
    </>
  );
}
