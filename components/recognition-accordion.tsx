"use client";

import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, ChevronDown, Newspaper, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { DynamicContentList } from "@/components/dynamic-content-list";
import { awards, publications } from "@/data/recognition";

function AccordionSection({
  title,
  description,
  icon: Icon,
  count,
  featuredTitle,
  featuredMeta,
  children,
}: {
  title: string;
  description: string;
  icon: typeof Award;
  count: number;
  featuredTitle: string;
  featuredMeta: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-paper shadow-card transition-shadow duration-300 hover:shadow-glow">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-4 p-5 text-left sm:p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand sm:size-14">
          <Icon size={25} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-semibold tracking-tight text-ink sm:text-xl">{title}</span>
            <span className="rounded-full bg-brand/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand">{count} entries</span>
          </span>
          <span className="mt-1 block text-sm text-muted">{description}</span>
          <span className="mt-3 block truncate text-sm font-semibold text-ink">Featured: {featuredTitle}</span>
          <span className="mt-0.5 block text-xs text-muted">{featuredMeta}</span>
        </span>
        <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink">
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.24, ease: "easeInOut" }}>
            <ChevronDown size={19} />
          </motion.span>
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-line bg-surface/50 p-4 sm:p-6">
              {children}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </article>
  );
}

export function RecognitionAccordion() {
  const verifiedAwards = awards.filter((item) => !item.isPlaceholder);
  const pressItems = publications.filter((item) => !item.isPlaceholder && item.sourceUrl);
  const featuredAward = verifiedAwards[0];
  const featuredPress = pressItems[0];

  if (!featuredAward || !featuredPress) return null;

  return (
    <section aria-labelledby="recognition-accordion-heading" className="border-b border-line bg-surface">
      <div className="container py-12 sm:py-16">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Independently recognised</p>
            <h2 id="recognition-accordion-heading" className="mt-3 font-display text-3xl tracking-tight text-ink sm:text-4xl">Awards, recognition & newspaper features.</h2>
            <p className="mt-3 leading-7 text-muted">Explore award evidence and newspaper coverage without crowding the landing page.</p>
          </div>
          <Link href="/recognition/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">View full recognition archive <ArrowUpRight size={16} /></Link>
        </div>
        <div className="grid gap-4">
          <AccordionSection
            title="Awards & Recognition"
            description="Industry awards, nominations and supporting certificate evidence."
            icon={Award}
            count={verifiedAwards.length}
            featuredTitle={featuredAward.name}
            featuredMeta={`${featuredAward.organization} · ${featuredAward.year}`}
          >
            <DynamicContentList section="awards" fallbackItems={awards} />
          </AccordionSection>
          <AccordionSection
            title="Newspaper Features & Press Coverage"
            description="Newspaper write-ups and independent media features about the work and recognition."
            icon={Newspaper}
            count={pressItems.length}
            featuredTitle={featuredPress.name}
            featuredMeta={`${featuredPress.organization} · ${featuredPress.year}`}
          >
            <DynamicContentList section="publications" fallbackItems={publications} />
          </AccordionSection>
        </div>
      </div>
    </section>
  );
}
