import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { education } from "@/data/site";
import { getPublishedSiteContent } from "@/lib/site-content";

export const revalidate = 60;
export const metadata: Metadata = { title: "Education", alternates: { canonical: "/education/" } };
export default async function EducationPage() { const content = await getPublishedSiteContent<{ title: string; description: string }>("education"); return <><PageHero eyebrow="Education" title={content.title ?? "A foundation in analysis, accountability and continuous learning."} description={content.description ?? "Academic and professional learning that supports a broad systems view of people, process and performance."}/><section className="section container"><div className="relative mx-auto max-w-3xl border-l border-line pl-7 sm:pl-10">{education.map((item) => <article key={item.school} className="relative mb-8 rounded-3xl border border-line bg-paper p-6 shadow-card transition duration-300 hover:border-brand/25 hover:shadow-glow last:mb-0"><span className="absolute -left-[39px] top-7 grid size-6 place-items-center rounded-full border-4 border-paper bg-brand sm:-left-[51px]"><BookOpen size={12} className="text-paper"/></span><p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand">{item.period}</p><h2 className="mt-3 text-xl font-semibold text-ink">{item.school}</h2><p className="mt-2 text-sm leading-6 text-muted">{item.qualification}</p>{"note" in item && item.note ? <p className="mt-2 text-xs leading-5 text-muted italic">{item.note}</p> : null}</article>)}</div></section></> }
