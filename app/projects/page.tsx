import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { ProjectsExplorer } from "@/components/projects-explorer";
import { getPublishedProjects } from "@/data/projects-server";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = { title: "Projects", alternates: { canonical: "/projects/" } };
export const dynamic = "force-dynamic";
export default async function ProjectsPage() {
  const projects = await getPublishedProjects();
  return <><PageHero eyebrow="Projects" title="Products, platforms and operational solutions." description="A detailed record of product thinking, business analysis, technical delivery and the evidence behind each project, with status labels that distinguish operational work from active development."/><section className="section container"><SectionHeading eyebrow="Case-study library" title="Selected work and product initiatives." description="Explore the problem, approach, architecture, delivery decisions, outcomes and verification boundaries for each project."/><div className="mt-12"><ProjectsExplorer projects={projects}/></div></section></>;
}
