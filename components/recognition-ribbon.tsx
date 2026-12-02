import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Award, Newspaper } from "lucide-react";
import { awards, publications } from "@/data/recognition";

/**
 * Evidence-first recognition block. Surfaces verified awards and the independent press
 * coverage of them directly under the hero, so a recruiter or endorsing assessor sees
 * third-party validation within the first scroll. All content is data-driven from
 * data/recognition.ts and nothing here is invented.
 */
export function RecognitionRibbon({ className = "" }: { className?: string }) {
  const verified = awards.filter((item) => !item.isPlaceholder);
  const press = publications.filter((item) => !item.isPlaceholder && item.sourceUrl);
  return (
    <section aria-labelledby="ribbon-heading" className={`border-b border-line bg-surface ${className}`}>
      <div className="container py-10 lg:py-14">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Independently recognised</p>
            <h2 id="ribbon-heading" className="font-display mt-3 text-2xl text-ink sm:text-3xl">
              Two industry awards in consecutive years, each reported in the Nigerian press.
            </h2>
          </div>
          <Link href="/recognition/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
            View certificates and sources <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {verified.map((award) => (
            <article key={award.starterKey} className="glass flex gap-5 rounded-3xl p-4 sm:p-5">
              {award.imageUrl && (
                <Image src={award.imageUrl} alt={`${award.name} evidence`} width={160} height={200} sizes="120px" className="hidden aspect-[4/5] w-28 shrink-0 rounded-2xl border border-line object-cover sm:block" />
              )}
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-foreground"><Award size={16} /> {award.year}</p>
                <h3 className="mt-2 text-lg font-semibold leading-snug text-ink">{award.name}</h3>
                <p className="mt-1 text-sm text-muted">{award.organization}</p>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium">
                  {award.sourceUrl && <a href={award.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand hover:underline">Official source <ArrowUpRight size={14} /></a>}
                  {award.fileUrl && (award.starterKey === "awards-0" ? <Link href="/downloads/?document=nita-2024-award-certificate#gated-documents" className="inline-flex items-center gap-1 text-ink hover:text-brand">Request certificate <ArrowUpRight size={14} /></Link> : <a href={award.fileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ink hover:text-brand">View certificate image <ArrowUpRight size={14} /></a>)}
                </div>
              </div>
            </article>
          ))}
        </div>

        {press.length > 0 && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {press.map((item) => (
              <a key={item.starterKey} href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-3 rounded-2xl border border-line bg-paper p-4 transition hover:border-brand/40">
                <Newspaper size={18} className="mt-0.5 shrink-0 text-brand" />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-muted">Press · {item.organization} · {item.year}</span>
                  <span className="mt-1 block text-sm font-medium leading-snug text-ink group-hover:text-brand">{item.name}</span>
                </span>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
