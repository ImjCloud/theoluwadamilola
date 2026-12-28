import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Gauge,
  Layers3,
} from "lucide-react";
import { notFound } from "next/navigation";

import { getPublishedProjects } from "@/data/projects-server";
import { Button } from "@/components/ui/button";
import { ProjectCover } from "@/components/project-cover";
import { AuroraBackground } from "@/components/aurora-background";
import { Reveal } from "@/components/motion/reveal";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const projects = await getPublishedProjects();
  const project = projects.find((item) => item.slug === slug);

  return {
    title: project ? project.title : "Project",
    alternates: { canonical: `/projects/${slug}/` },
    ...(project ? { description: project.summary } : {}),
  };
}

export default async function ProjectDetailPage({
  params,
}: PageProps) {
  const { slug } = await params;
  const projects = await getPublishedProjects();
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    notFound();
  }

  const status = project.statusLabel || project.maturity;

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line bg-surface/35 py-14 sm:py-20 lg:py-24">
        <AuroraBackground variant="subtle" />
        <div className="absolute inset-0 -z-10 bg-grid opacity-[0.28] [mask-image:radial-gradient(ellipse_70%_75%_at_18%_0%,black,transparent)]" />
        <div className="absolute inset-x-0 top-0 -z-10 h-px bg-brand-gradient opacity-40" />
        <div className="container relative">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
          >
            <ArrowLeft size={16} />
            All projects
          </Link>

          <div className="mt-9 grid gap-10 lg:grid-cols-[1.05fr_.95fr] lg:items-end">
            <Reveal>
              <p className="eyebrow">{project.category}</p>

              <h1 className="mt-5 text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.045em] text-ink sm:text-5xl lg:text-6xl">
                {project.title}
              </h1>

              <div aria-hidden="true" className="mt-6 h-1 w-16 rounded-full bg-brand-gradient" />

              <p className="mt-6 max-w-xl text-lg leading-8 text-muted sm:text-xl">
                {project.summary}
              </p>

              {status ? <p className="mt-5 inline-flex rounded-full border border-brand/20 bg-brand/5 px-3 py-1.5 text-xs font-semibold text-brand">{status}</p> : null}
              <div className="mt-7 flex flex-wrap gap-2">
                <span className="rounded-full bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand">
                  {project.role}
                </span>

                <span className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-muted">
                  {project.period}
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <ProjectCover category={project.category} className="aspect-[16/10] shadow-glass-lg" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Metric strip */}
      <section className="border-b border-line bg-surface">
        <div className="container grid gap-4 py-8 sm:grid-cols-3">
          <MetricCard label="Result or scope indicator" value={project.kpi} />
          <MetricCard label="Role" value={project.role} />
          <MetricCard label="Timeframe" value={project.period} />
        </div>
      </section>

      {project.statusNote ? <section className="container pt-8"><div className="rounded-2xl border border-brand/20 bg-brand/[0.04] px-5 py-4 text-sm leading-6 text-muted"><strong className="text-ink">Status note: </strong>{project.statusNote}</div></section> : null}

      <section className="section container">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_.75fr]">
          <div className="grid gap-10">
            <CaseSection
              icon={Gauge}
              label="01 · What was the problem?"
              content={project.problem}
            />

            <CaseSection
              icon={Layers3}
              label="02 · What was my role?"
              content={project.approach}
            />

            {project.decision ? <CaseSection icon={Layers3} label="03 · What did I decide?" content={project.decision} /> : null}

            <article>
              <span className="grid size-10 place-items-center rounded-2xl bg-brand/10 text-brand"><ClipboardList size={19} /></span>
              <h2 className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-brand">04 · What was delivered?</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {project.deliverables.map((item) => <li key={item} className="flex items-start gap-2 rounded-2xl border border-line bg-paper p-4 text-sm leading-6 text-ink"><CheckCircle2 size={16} className="mt-1 shrink-0 text-brand" />{item}</li>)}
              </ul>
            </article>

            <CaseSection
              icon={CheckCircle2}
              label="05 · What changed?"
              content={project.outcome}
              highlight
            />
            {project.evidenceNotes?.length || project.evidenceLinks?.length ? <article className="rounded-3xl border border-line bg-surface p-6"><p className="eyebrow">06 · What proves it?</p><h2 className="mt-3 text-2xl font-semibold text-ink">Evidence and validation</h2><ul className="mt-5 grid gap-3">{project.evidenceNotes?.filter((item) => item.trim()).map((item) => <li key={item} className="flex gap-3 text-sm leading-6 text-muted"><CheckCircle2 size={16} className="mt-1 shrink-0 text-brand" />{item}</li>)}</ul>{project.evidenceLinks?.length ? <div className="mt-5 grid gap-2 border-t border-line pt-4">{project.evidenceLinks.filter((link) => link.url.startsWith("https://")).map((link) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand hover:underline">{link.label} ↗</a>)}</div> : null}</article> : null}
            {project.limitations?.length ? <article className="rounded-3xl border border-line p-6"><p className="eyebrow">Scope & verification</p><h2 className="mt-3 text-2xl font-semibold text-ink">What is not being claimed</h2><ul className="mt-5 grid gap-3">{project.limitations.filter((item) => item.trim()).map((item) => <li key={item} className="flex gap-3 text-sm leading-6 text-muted"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-muted" />{item}</li>)}</ul></article> : null}
            {project.sections?.map((section, index) => <CaseSection key={section.heading} icon={index % 2 ? ClipboardList : Layers3} label={section.heading} content={section.body} />)}
            {project.media?.length ? <article className="rounded-3xl border border-line bg-surface p-6"><p className="eyebrow">Project evidence</p><h2 className="mt-3 text-2xl font-semibold text-ink">Screenshots & supporting files</h2><div className="mt-5 grid gap-3 sm:grid-cols-2">{project.media.map((asset) => asset.type.startsWith("image/") ? <a key={asset.url} href={asset.url} target="_blank" rel="noreferrer" className="overflow-hidden rounded-2xl border border-line bg-paper text-sm font-semibold text-brand hover:border-brand/40"><Image src={asset.url} alt={asset.label} width={900} height={560} unoptimized className="aspect-[16/10] w-full object-cover" /><span className="block px-4 py-3">{asset.label}<span className="mt-1 block text-xs font-normal text-muted">Open full-size image</span></span></a> : <Link key={asset.url} href="/downloads/#gated-documents" className="overflow-hidden rounded-2xl border border-line bg-paper text-sm font-semibold text-brand hover:border-brand/40"><div className="grid aspect-[16/10] place-items-center bg-surface text-3xl">PDF</div><span className="block px-4 py-3">{asset.label}<span className="mt-1 block text-xs font-normal text-muted">Request document by email</span></span></Link>)}</div></article> : null}
          </div>

          <aside className="h-fit glass-strong rounded-4xl p-6 shadow-glass-lg lg:sticky lg:top-24">
            <ClipboardList className="text-brand" />

            <h2 className="mt-4 text-xl font-semibold text-ink">
              Project snapshot
            </h2>

            <dl className="mt-6 grid gap-5 text-sm">
              <div>
                <dt className="font-semibold text-ink">Role</dt>

                <dd className="mt-1 leading-6 text-muted">
                  {project.role}
                </dd>
              </div>

              <div>
                <dt className="font-semibold text-ink">
                  Tools & methods
                </dt>

                <dd className="mt-2 flex flex-wrap gap-2">
                  {project.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full bg-brand/10 px-2.5 py-1 text-xs text-brand"
                    >
                      {tool}
                    </span>
                  ))}
                </dd>
              </div>

              <div>
                <dt className="font-semibold text-ink">
                  Result or scope indicator
                </dt>

                <dd className="mt-1 text-brand">{project.kpi}</dd>
              </div>

            </dl>

            <Button
              asChild
              variant="brand"
              className="mt-7 w-full"
            >
              <Link href="/contact">
                Discuss a similar challenge
                <ArrowRight size={16} />
              </Link>
            </Button>
          </aside>
        </div>
      </section>
    </>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-2xl px-5 py-4">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.13em] text-brand">{label}</p>
      <p className="mt-1.5 text-sm font-semibold leading-6 text-ink">{value}</p>
    </div>
  );
}

function CaseSection({
  icon: Icon,
  label,
  content,
  highlight = false,
}: {
  icon: typeof Gauge;
  label: string;
  content: string;
  highlight?: boolean;
}) {
  return (
    <article className={highlight ? "rounded-4xl border border-brand/20 bg-brand/[0.04] p-6" : undefined}>
      <span className="grid size-10 place-items-center rounded-2xl bg-brand/10 text-brand">
        <Icon size={19} />
      </span>

      <h2 className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-brand">
        {label}
      </h2>

      <p className="mt-3 text-xl leading-8 text-ink sm:text-2xl">
        {content}
      </p>
    </article>
  );
}
