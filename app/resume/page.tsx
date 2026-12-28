import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Award, Download, GraduationCap, Trophy } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Button } from "@/components/ui/button";
import { PrintButton } from "@/components/print-button";
import { certifications, education, experience, leadership, siteConfig } from "@/data/site";
import { GatedDownloads } from "@/components/gated-downloads";
import { awards } from "@/data/recognition";

export const metadata: Metadata = { title: "Resume", alternates: { canonical: "/resume/" } };

const resumeUrl = new URL("/downloads/?document=current-resume#gated-documents", siteConfig.url).href;
const qrCodeSrc = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=8&data=${encodeURIComponent(resumeUrl)}`;

export default function ResumePage() {
  return (
    <>
      <PageHero eyebrow="Resume" title="A concise record of delivery, analysis and leadership." description="Explore your professional experience, print this page, or request the full CV through a secure email link.">
        <div className="mt-7 flex flex-wrap items-center gap-3 print:hidden">
          <Button asChild size="lg" variant="brand"><a href="/downloads/?document=current-resume#gated-documents"><Download size={18} /> Request PDF resume by email</a></Button>
          <PrintButton />
        </div>
      </PageHero>

      <section className="container pt-8 print:hidden"><GatedDownloads /></section>
      <section className="section container">
        <div className="grid min-w-0 gap-5 lg:grid-cols-[1.1fr_.9fr] [&>*]:min-w-0">
          <div className="grid min-w-0 gap-5 [&>*]:min-w-0">
            <article className="rounded-4xl border border-line bg-paper p-7 shadow-card sm:p-9">
              <p className="eyebrow">Professional experience</p>
              <div className="mt-7 grid gap-7">
                {experience.map((item) => (
                  <div key={item.company}>
                    <p className="font-semibold text-ink">{item.role}</p>
                    <p className="mt-1 text-sm text-brand">{item.company}, {item.period}</p>
                    <p className="mt-3 text-sm leading-6 text-muted">{item.summary}</p>
                  </div>
                ))}
              </div>
            </article>

            <article className="rounded-4xl border border-line bg-surface p-6 print:hidden">
              <p className="eyebrow">Private document access</p><h2 className="mt-3 text-xl font-semibold text-ink">Get the complete CV by email</h2><p className="mt-2 text-sm leading-6 text-muted">The downloadable CV is delivered through a private, expiring link so requests can be tracked without exposing the PDF as a public website file.</p><Link href="/downloads/?document=current-resume#gated-documents" className="mt-4 inline-flex text-sm font-semibold text-brand hover:underline">Request the CV <span aria-hidden="true" className="ml-1">→</span></Link>
            </article>
          </div>

          <div className="grid min-w-0 gap-5 [&>*]:min-w-0">
            <article className="rounded-4xl border border-line bg-paper p-7 shadow-card">
              <GraduationCap className="text-brand" />
              <h2 className="mt-4 text-xl font-semibold text-ink">Education</h2>
              <div className="mt-5 grid gap-4">
                {education.map((item) => (
                  <div key={item.school}>
                    <p className="text-sm font-semibold text-ink">{item.school}</p>
                    <p className="mt-1 text-xs leading-5 text-muted">{item.qualification}<br />{item.period}</p>
                    {"note" in item && item.note ? <p className="mt-1 text-xs leading-5 text-muted italic">{item.note}</p> : null}
                  </div>
                ))}
              </div>
            </article>

            <article className="rounded-4xl border border-line bg-paper p-7 shadow-card">
              <Award className="text-brand" />
              <h2 className="mt-4 text-xl font-semibold text-ink">Credentials</h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {certifications.map((item) => <span key={item.name} className="rounded-full bg-brand/10 px-3 py-2 text-xs font-medium text-brand">{item.name}</span>)}
              </div>
            </article>

            <article className="relative overflow-hidden rounded-4xl bg-brand-gradient p-7 text-white">
              <div className="pointer-events-none absolute -right-8 -top-8 size-40 rounded-full bg-white/15 blur-2xl" />
              <Trophy className="text-accent-foreground" />
              <h2 className="mt-4 text-xl font-semibold">Leadership & recognition</h2>
              <ul className="mt-3 grid gap-2 text-sm leading-6 text-white/80">
                {leadership.slice(0, 3).map((item) => <li key={item.title}>{item.title}</li>)}
              </ul>
            </article>

            <article className="rounded-4xl border border-line bg-paper p-7 shadow-card">
              <Award className="text-brand" />
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-brand">Selected award · {awards[0].year}</p>
              <h2 className="mt-2 text-xl font-semibold text-ink">{awards[0].name}</h2>
              <p className="mt-1 text-sm text-muted">{awards[0].organization}</p>
              <Link href="/recognition/" className="mt-5 inline-flex text-sm font-semibold text-brand hover:underline">Awards, publications & evidence <span aria-hidden="true" className="ml-1">→</span></Link>
            </article>

            <article className="flex items-center gap-5 rounded-4xl border border-line bg-paper p-6 shadow-card print:hidden">
              {/* Rendered client-side by a public QR service; no personal data beyond the public resume URL is sent. */}
              <Image src={qrCodeSrc} alt="QR code linking to the online resume" width={88} height={88} unoptimized className="rounded-xl border border-line" />
              <div>
                <p className="text-sm font-semibold text-ink">Scan to open on another device</p>
                <p className="break-long-text mt-1 text-xs leading-5 text-muted">Links to the secure CV request form at {resumeUrl.replace("https://", "")}</p>
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
