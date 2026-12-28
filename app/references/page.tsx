import type { Metadata } from "next";
import { Linkedin, Mail, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { siteConfig } from "@/data/site";
import { ReferenceLettersList } from "@/components/reference-letters-list";

export const metadata: Metadata = { title: "References", alternates: { canonical: "/references/" } };

export default function ReferencesPage() {
  return (
    <>
      <PageHero
        eyebrow="References"
        title="Built for verified evidence, not invented praise."
        description="Professional references, recommendation letters and LinkedIn recommendations, shared directly rather than posted here without permission."
      />
      <section className="section container">
        <ReferenceLettersList />


        <div className="mx-auto max-w-2xl rounded-4xl border border-line bg-paper p-8 text-center shadow-card sm:p-12">
          <ShieldCheck size={34} className="mx-auto text-brand" />
          <h2 className="mt-6 text-2xl font-semibold tracking-[-0.03em] text-ink">Happy to connect you directly with former managers and colleagues.</h2>
          <p className="mt-4 leading-7 text-muted">Rather than publish quotes here without the person&apos;s sign-off, I share verified references, recommendation letters and contact details for former managers directly with hiring teams during the interview process.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={`mailto:${siteConfig.email}`} className="inline-flex items-center gap-2 rounded-full bg-brand-gradient px-5 py-3 text-sm font-semibold text-brand-foreground shadow-glow transition"><Mail size={16} /> Request references</a>
            <a href={siteConfig.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-semibold text-ink transition hover:border-brand/40"><Linkedin size={16} /> View LinkedIn recommendations</a>
          </div>
        </div>
      </section>
    </>
  );
}
