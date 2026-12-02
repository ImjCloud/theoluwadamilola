import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";

export function PageHero({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line bg-surface/60 pb-14 pt-12 sm:pb-20 sm:pt-16 lg:pb-24">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-grid opacity-[0.22] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div className="container relative">
        <Reveal>
          <div className="flex items-center justify-between gap-6 border-b border-line pb-4">
            <p className="eyebrow">{eyebrow}</p>
            <p className="hidden text-sm text-muted sm:block">Oluwadamilola John Joseph</p>
          </div>
          <div className="mt-10 grid gap-8 lg:grid-cols-[1.35fr_.65fr] lg:items-end lg:gap-16">
            <h1 className="text-balance text-[2.25rem] sm:text-5xl lg:text-[3.5rem]">{title}</h1>
            <p className="max-w-md text-pretty text-lg leading-8 text-muted lg:pb-2">{description}</p>
          </div>
          {children}
        </Reveal>
      </div>
    </section>
  );
}
