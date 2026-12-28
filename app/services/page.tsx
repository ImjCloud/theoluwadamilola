import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { getPublishedSiteContent } from "@/lib/site-content";
import { Button } from "@/components/ui/button";

export const revalidate = 60;
export const metadata: Metadata = { title: "Services", alternates: { canonical: "/services/" } };

type Service = { title: string; description: string; deliverables?: string[] };

const defaultServices: Service[] = [
  {
    "title": "Business analysis & discovery",
    "description": "Requirements elicitation, process mapping, BRDs, user stories and acceptance criteria that give delivery teams a dependable starting point."
  },
  {
    "title": "Agile delivery support",
    "description": "Backlog refinement, sprint rituals, delivery forecasting, UAT coordination and an operating rhythm for cross-functional teams."
  },
  {
    "title": "Process improvement",
    "description": "Current-state analysis, fit-gap assessment, KPI frameworks and future-state design that make operations clearer and more efficient."
  },
  {
    "title": "Stakeholder alignment",
    "description": "Decision-ready reporting, workshops and communication that keep business, product and engineering working from the same picture."
  }
];

function cleanServices(value: unknown): Service[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const list = value.filter((x): x is Service => !!x && typeof (x as Service).title === "string" && typeof (x as Service).description === "string");
  return list.length ? list : undefined;
}

export default async function ServicesPage() {
  const content = await getPublishedSiteContent<{ title: string; description: string; items: unknown }>("services");
  const services = cleanServices(content.items) ?? defaultServices;
  return (
    <>
      <PageHero eyebrow="Services" title={content.title ?? "Practical support for complex delivery moments."} description={content.description ?? "Engagements are tailored to the team, the product stage and the decision that needs to be made next."} />
      <section className="section container">
        <ul className="border-t border-line">
          {services.map((service) => (
            <li key={service.title} className="grid gap-4 border-b border-line py-9 md:grid-cols-[.8fr_1.2fr] md:gap-14 lg:py-12">
              <h2 className="font-display text-3xl leading-tight text-ink sm:text-[2.1rem]">{service.title}</h2>
              <div>
                <p className="max-w-xl text-lg leading-8 text-muted">{service.description}</p>
                {service.deliverables?.length ? (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {service.deliverables.map((item) => <li key={item} className="rounded-full border border-line bg-surface px-3 py-1 text-sm text-ink">{item}</li>)}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="container pb-20 sm:pb-28"><div className="relative overflow-hidden rounded-4xl bg-brand-gradient p-8 text-white sm:flex sm:items-center sm:justify-between"><div className="pointer-events-none absolute -right-10 -top-10 size-52 rounded-full bg-white/15 blur-3xl" /><div><p className="text-xl font-semibold">Have a delivery challenge in view?</p><p className="mt-2 text-sm text-white/80">Let&apos;s identify the clearest next step.</p></div><Button asChild variant="light" className="relative mt-5 sm:mt-0"><Link href="/contact/">Get in touch <ArrowRight size={16}/></Link></Button></div></section>
    </>
  );
}
