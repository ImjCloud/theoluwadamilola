import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, CheckCircle2, Download, FolderOpen, Sparkles, Target, UsersRound } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { AuroraBackground } from "@/components/aurora-background";
import { HeroVisual } from "@/components/hero-visual";
import { ProjectCard } from "@/components/project-card";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { DownloadsLibrary } from "@/components/downloads-library";
import { RecognitionAccordion } from "@/components/recognition-accordion";
import { SkillsPanel } from "@/components/skills-panel";
import { TestimonialsList } from "@/components/testimonials-list";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { certifications, education, recruiterFacts, siteConfig, stats } from "@/data/site";
import { publishedProjects } from "@/data/projects";
import { getPublishedSiteContent } from "@/lib/site-content";

export const revalidate = 60;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const content = await getPublishedSiteContent<{ eyebrow: string; title: string; description: string; aboutHeading: string; aboutBody: string }>("home");
  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line bg-paper">
        <AuroraBackground />
        <div className="absolute inset-0 -z-10 bg-grid opacity-[0.28] [mask-image:radial-gradient(ellipse_70%_65%_at_25%_0%,black,transparent)]" />
        <div className="container grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.08fr_.92fr] lg:gap-10 lg:py-16">
          <Reveal>
            <p className="eyebrow">{content.eyebrow ?? "Digital transformation · Business analysis · Product delivery"}</p>
            <h1 className="mt-6 max-w-4xl text-balance text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.04em] text-ink sm:text-4xl lg:text-[3.25rem]">{content.title ?? "I turn complex business needs into digital products and better ways of working."}</h1>
            <p className="mt-7 max-w-xl text-pretty text-base leading-7 text-muted">{content.description ?? "I’m Oluwadamilola John Joseph, a Digital Technology Business Analyst. I connect business needs, people, processes and technology—translating ambiguity into clear requirements, practical digital solutions and measurable delivery outcomes."}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="brand"><a href="/downloads/?document=current-resume#gated-documents"><Download size={18} /> Request CV by email</a></Button>
              <Button asChild variant="secondary" size="lg"><Link href="/projects/"><FolderOpen size={18} /> Explore my work</Link></Button>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-5 text-sm text-muted">
              <span className="inline-flex items-center gap-2.5 font-medium text-ink"><span className="relative flex size-2"><span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-brand" /><span className="relative inline-flex size-2 rounded-full bg-brand" /></span>Open to UK-based and international opportunities</span>
              <span className="hidden h-4 w-px bg-line sm:block" aria-hidden="true" />
              <span>Lagos, Nigeria <span className="font-mono text-xs text-muted">(GMT+1)</span></span>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <HeroVisual />
          </Reveal>
        </div>
      </section>

      <section aria-label="Selected career outcomes" className="container relative -mt-px grid border-x border-y border-line sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="border-b border-line px-5 py-8 last:border-b-0 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:last:border-r-0">
            <p className="font-display text-5xl text-ink">
              {stat.value}{stat.suffix}
            </p>
            <p className="mt-2 max-w-32 text-sm leading-5 text-muted">{stat.label}</p>
          </div>
        ))}
      </section>

      <RecognitionAccordion />
      <section className="container py-6"><Link href="/public-work/" className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline">Read my published writing <ArrowRight size={16} /></Link></section>

      {/* Recruiter quick-facts strip */}
      <section className="border-b border-line bg-surface">
        <div className="container grid gap-4 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6 lg:py-10">
          {recruiterFacts.map((fact) => (
            <div key={fact.label} className="glass rounded-2xl px-5 py-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.13em] text-brand">{fact.label}</p>
              <p className="mt-1.5 text-sm font-semibold text-ink">{fact.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section container" aria-labelledby="about-heading">
        <Reveal><SectionHeading eyebrow="01 · About" title="Connecting business needs, people, processes and technology." description="I work across discovery, business analysis and delivery to help teams understand the problem, shape the right solution and move from requirements to implementation with clarity." /></Reveal>
        <div className="mt-12 grid gap-5 lg:grid-cols-[1.12fr_.88fr]">
          <Reveal><article className="rounded-4xl border border-line bg-paper p-7 shadow-card sm:p-9"><p id="about-heading" className="text-2xl font-semibold tracking-[-.03em] text-ink">{content.aboutHeading ?? "Clarity is a competitive advantage."}</p><p className="mt-5 leading-8 text-muted">{content.aboutBody ?? "Across SaaS, fintech, HR-tech, food-tech and regulated operations, I connect stakeholder needs with process design, digital products and implementation. My work spans discovery, requirements engineering, process improvement, workflow automation, UAT and delivery coordination. I focus on making complex work understandable, testable and measurable—from the first problem statement through implementation and continuous improvement."}</p></article></Reveal>
          <Reveal delay={0.08}><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">{[
            [Target, "Outcome-led", "Every requirement should trace to a business outcome, user need or delivery decision."],
            [UsersRound, "People-aware", "Better products emerge when stakeholders and delivery teams have shared language."],
            [CheckCircle2, "Evidence-driven", "I use acceptance criteria, UAT and clear metrics to replace assumptions with confidence."],
          ].map(([Icon, title, description]) => <article key={title as string} className="rounded-3xl border border-line bg-surface p-5 transition hover:border-brand/25"><Icon size={20} className="text-brand" /><h3 className="mt-4 font-semibold text-ink">{title as string}</h3><p className="mt-2 text-sm leading-6 text-muted">{description as string}</p></article>)}</div></Reveal>
        </div>
      </section>

      <section className="section border-y border-line bg-surface" aria-labelledby="experience-heading"><div className="container"><Reveal><div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><SectionHeading eyebrow="02 · Experience" title="Building momentum across complex delivery environments." description="Selected roles where I have led discovery, structured delivery and made performance more visible." /><Button asChild variant="secondary"><Link href="/experience/">Full experience <ArrowRight size={16} /></Link></Button></div></Reveal><Reveal delay={0.1}><div id="experience-heading"><ExperienceTimeline /></div></Reveal></div></section>

      <section className="section container" aria-labelledby="work-heading"><Reveal><div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><SectionHeading eyebrow="03 · Selected work" title="Selected product and delivery work." description="From delivery rescue to operational digitisation, each case study describes the problem, my contribution and the available evidence." /><Button asChild variant="secondary"><Link href="/projects/">All projects <ArrowRight size={16} /></Link></Button></div></Reveal><div id="work-heading" className="mt-12 grid gap-6 lg:grid-cols-3">{publishedProjects.map((project, index) => <Reveal key={project.slug} delay={index * 0.08}><ProjectCard project={project} /></Reveal>)}</div></section>

      <section className="section border-y border-line" aria-labelledby="skills-heading"><div className="container"><Reveal><SectionHeading eyebrow="04 · Capabilities" title="The analytical toolkit behind the delivery." description="A practical blend of business analysis, digital product delivery, process improvement, workflow automation, stakeholder management and data-informed decision-making. Tap a category to explore." /></Reveal><div id="skills-heading" className="mt-12"><Reveal delay={0.08}><SkillsPanel /></Reveal></div></div></section>

      <section className="section container" aria-labelledby="downloads-heading"><Reveal><div className="relative overflow-hidden rounded-4xl bg-ink px-6 py-10 text-paper sm:p-10 lg:p-12"><div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-brand/25 blur-[100px]" /><div className="pointer-events-none absolute -left-20 bottom-0 size-64 rounded-full bg-teal/15 blur-[100px]" /><div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"><div className="max-w-2xl"><p className="eyebrow text-accent">05 · Downloads</p><h2 id="downloads-heading" className="mt-4 text-balance text-3xl font-semibold tracking-[-.035em] sm:text-4xl">A focused library of professional resources.</h2><p className="mt-4 leading-7 text-paper/70">Request the latest CV and supporting professional documents by email, or explore the published case studies.</p></div><Button asChild variant="light"><Link href="/downloads/">Open document library <ArrowRight size={16} /></Link></Button></div></div></Reveal><div className="mt-8"><DownloadsLibrary compact /></div></section>

      <section className="section border-y border-line bg-surface" aria-labelledby="credentials-heading"><div className="container"><Reveal><SectionHeading eyebrow="06 · Credentials & education" title="Learning that keeps the toolkit current." /></Reveal><div id="credentials-heading" className="mt-12 grid gap-5 lg:grid-cols-[1.1fr_.9fr]"><div className="grid gap-4 sm:grid-cols-2">{certifications.map((certification, index) => <Reveal key={certification.name} delay={index * .05}><article className="rounded-3xl border border-line bg-paper p-5 shadow-card transition hover:shadow-glow"><span className="inline-flex rounded-full bg-brand/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[.12em] text-brand">{certification.status}</span><h3 className="mt-6 text-lg font-semibold text-ink">{certification.name}</h3><p className="mt-1 text-sm text-muted">{certification.organisation}</p></article></Reveal>)}</div><Reveal delay={.1}><article className="rounded-4xl border border-line bg-paper p-7 shadow-card"><CalendarDays className="text-brand" size={22} /><h3 className="mt-5 text-2xl font-semibold tracking-[-.03em] text-ink">Education</h3><div className="mt-6 grid gap-6">{education.map((item) => <div key={item.school} className="border-l-2 border-brand/30 pl-4"><p className="font-semibold text-ink">{item.school}</p><p className="mt-1 text-sm leading-6 text-muted">{item.qualification}</p><p className="mt-1 text-xs font-medium text-brand">{item.period}</p></div>)}</div></article></Reveal></div></div></section>

      <section className="section border-y border-line" aria-labelledby="testimonials-heading"><div className="container"><Reveal><div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><SectionHeading eyebrow="07 · Testimonials" title="Recommendations from people I've worked with." description="Every recommendation here is submitted directly and reviewed before publishing." /><Button asChild variant="secondary"><Link href="/testimonials/">All testimonials <ArrowRight size={16} /></Link></Button></div></Reveal><div id="testimonials-heading" className="mt-12"><Reveal delay={0.08}><TestimonialsList /></Reveal></div></div></section>

      <section className="section container" aria-labelledby="contact-heading"><Reveal><div className="relative isolate overflow-hidden rounded-[2.2rem] bg-brand-gradient px-6 py-12 text-white sm:p-12 lg:px-16"><div className="absolute -right-16 -top-20 -z-10 size-72 rounded-full bg-white/15 blur-3xl" /><div className="absolute inset-0 -z-10 bg-grid opacity-[0.08]" /><Sparkles className="text-accent" size={24} /><h2 id="contact-heading" className="mt-6 max-w-3xl text-balance text-4xl font-semibold tracking-[-.04em] sm:text-5xl">Ready to turn a complicated brief into a clear next step?</h2><p className="mt-5 max-w-xl text-lg leading-8 text-white/85">I&apos;m open to conversations about business analysis, digital products, workflow automation, implementation and technology transformation.</p><div className="mt-8 flex flex-wrap gap-3"><Button asChild variant="light" size="lg"><Link href="/contact/">Start a conversation <ArrowRight size={18} /></Link></Button><Button asChild variant="secondary" size="lg" className="border-white/30 bg-white/10 text-white hover:bg-white/20"><a href={siteConfig.linkedin} target="_blank" rel="noreferrer">Connect on LinkedIn</a></Button></div></div></Reveal></section>
    </>
  );
}
