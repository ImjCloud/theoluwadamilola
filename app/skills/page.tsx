import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { SkillsPanel } from "@/components/skills-panel";
import { DynamicContentList } from "@/components/dynamic-content-list";

export const metadata: Metadata = { title: "Skills", alternates: { canonical: "/skills/" } };

export default function SkillsPage() {
  return (
    <>
      <PageHero eyebrow="Skills" title="A flexible toolkit for moving work forward." description="A strong BA, PM and agile-delivery foundation, backed by collaboration tools and growing analytics depth. Tap a category to explore." />
      <section className="section container">
        <SkillsPanel />
        <div className="mt-10"><DynamicContentList section="skills" /></div>
      </section>
    </>
  );
}
