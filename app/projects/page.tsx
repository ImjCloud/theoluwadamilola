import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { ProjectsExplorer } from "@/components/projects-explorer";
import { getPublishedProjects } from "@/data/projects-server";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = { title: "Projects", alternates: { canonical: "/projects/" } };
export const dynamic = "force-dynamic";
export default async function ProjectsPage() {
  const projects = await getPublishedProjects();
  return <><PageHero eyebrow="Projects" title="Products, platforms and operational solutions." description="A detailed record of product thinking, business analysis, technical delivery and the evidence behind each project, with distinct status labels for client engagements, internal operational tools and personal products."/><section className="section container"><SectionHeading eyebrow="Case-study library" title="Selected work and product initiatives." description="Each case study separates the problem, my role, decisions, deliverables, outcomes and supporting evidence."/><div className="mt-12"><ProjectsExplorer projects={projects}/></div></section></>;
}
