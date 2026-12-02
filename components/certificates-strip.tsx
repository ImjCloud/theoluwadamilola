import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Clock } from "lucide-react";
import { certifications } from "@/data/site";
import { DynamicContentList } from "@/components/dynamic-content-list";

/** Compact credentials block for the About page. Uploaded certificates from the admin area appear below the list. */
export function CertificatesStrip() {
  return (
    <section aria-labelledby="certificates-heading" className="border-b border-line">
      <div className="container py-10 lg:py-14">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Credentials</p>
            <h2 id="certificates-heading" className="font-display mt-3 text-2xl text-ink sm:text-3xl">Certifications and training.</h2>
          </div>
          <Link href="/certifications/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">All certifications <ArrowUpRight size={16} /></Link>
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {certifications.map((item) => {
            const inProgress = item.status.toLowerCase() !== "completed";
            return (
              <li key={item.name} className="flex items-start gap-3 rounded-2xl border border-line bg-paper p-4 shadow-card">
                {inProgress ? <Clock size={20} className="mt-0.5 shrink-0 text-accent-foreground" /> : <BadgeCheck size={20} className="mt-0.5 shrink-0 text-brand" />}
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-snug text-ink">{item.name}</span>
                  <span className="mt-1 block text-xs text-muted">{item.organisation} · {item.status}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <div className="mt-6"><DynamicContentList section="certificates" /></div>
      </div>
    </section>
  );
}
