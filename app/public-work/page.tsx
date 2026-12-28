import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { DynamicContentList } from "@/components/dynamic-content-list";
import { publicWork } from "@/data/recognition";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Writing & public work",
  description: "Authored writing and public professional contributions by Oluwadamilola John Joseph.",
  alternates: { canonical: "/public-work/" },
};

export default function PublicWorkPage() {
  return (
    <>
      <PageHero eyebrow="Public work" title="Writing and ideas shared beyond the project team." description="Articles I authored and published through external outlets, separate from press coverage about me." />
      <section className="section container">
        <DynamicContentList section="publicwork" fallbackItems={publicWork} />
      </section>
    </>
  );
}
