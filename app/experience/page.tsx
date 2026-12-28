import type { Metadata } from "next";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { getPublishedSiteContent } from "@/lib/site-content";
import type { experience } from "@/data/site";
import { DynamicContentList } from "@/components/dynamic-content-list";

export const revalidate = 60;

type ExperienceItem = (typeof experience)[number];

export const metadata: Metadata = { title: "Experience", alternates: { canonical: "/experience/" } };
export default async function ExperiencePage() {
  const content = await getPublishedSiteContent<{ items: unknown }>("experience");
  const items = Array.isArray(content.items) && content.items.every((x) => x && typeof (x as { company?: unknown }).company === "string" && typeof (x as { role?: unknown }).role === "string") ? (content.items as ExperienceItem[]) : undefined;
  return <><PageHero eyebrow="Experience" title="Experience anchored in outcomes, not activity." description="A track record of turning operational needs into organised work, steadier delivery and measurable improvement." /><section className="section container"><SectionHeading eyebrow="Career timeline" title="From business ownership to digital delivery." description="Responsibilities, tools and outcomes by role. Client-sensitive details are kept general." /><ExperienceTimeline items={items} /><div className="mt-10"><DynamicContentList section="experience" /></div></section></>;
}
