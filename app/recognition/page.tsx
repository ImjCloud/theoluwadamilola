import type { Metadata } from "next";
import Link from "next/link";
import { Award, BookOpen } from "lucide-react";
import { DynamicContentList } from "@/components/dynamic-content-list";
import { PageHero } from "@/components/page-hero";
import { GatedDownloads } from "@/components/gated-downloads";
import { SectionHeading } from "@/components/ui/section-heading";
import { awards, publications } from "@/data/recognition";

export const metadata: Metadata = {
  title: "Publications & Media Recognition",
  description: "Industry awards and external media coverage featuring Oluwadamilola John Joseph's work in digital business analysis.",
  keywords: ["Business Analyst award", "digital business analysis", "Titans of Tech Africa Awards", "Nigeria Technology Awards", "media recognition"],
  alternates: { canonical: "/recognition/" },
};

export default function RecognitionPage() {
  return (
    <>
      <PageHero
        eyebrow="Professional recognition"
        title="Industry awards and media coverage."
        description="A record of professional recognition, media profiles and award coverage. My authored work has its own dedicated page."
      />
      <section className="container pt-8"><GatedDownloads /></section>
      <section className="section container">
        <section aria-label="Awards">
          <SectionHeading
            eyebrow="Awards"
            title="Recognition for work and contribution."
            description="Awards won, awarding organisation, notification and presentation dates where documented, and source links."
          />
          <div className="mt-8">
            <DynamicContentList section="awards" fallbackItems={awards} />
          </div>
        </section>

        <section aria-label="Media coverage" className="mt-20 border-t border-line pt-16">
          <SectionHeading
            eyebrow="Media coverage"
            title="Press coverage and professional profiles."
            description="Award reports and professional profiles published by external outlets, including guest contributions. These are separate from my own writing."
          />
          <div className="mt-8">
            <DynamicContentList section="publications" fallbackItems={publications} />
          </div>
        </section>

        <Link href="/public-work/" className="mt-8 inline-flex font-semibold text-brand hover:underline">Read my authored writing →</Link>
        <div className="mt-16 grid gap-4 rounded-4xl border border-line bg-surface p-6 sm:grid-cols-2 sm:p-8">
          <div className="flex items-start gap-3">
            <Award className="mt-1 shrink-0 text-brand" size={20} />
            <p className="text-sm leading-6 text-muted">Award evidence may include a certificate, official award announcement or organiser profile.</p>
          </div>
          <div className="flex items-start gap-3">
            <BookOpen className="mt-1 shrink-0 text-brand" size={20} />
            <p className="text-sm leading-6 text-muted">Media evidence includes the original publisher page and article date, alongside the award it reports.</p>
          </div>
        </div>
      </section>
    </>
  );
}
