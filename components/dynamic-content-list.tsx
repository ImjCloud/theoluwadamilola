"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Award, BookOpen, Download, ExternalLink, FileText } from "lucide-react";
import { AwardImagePreview } from "@/components/award-image-preview";
import type { RecognitionItem } from "@/data/recognition";

type ContentItem = {
  id: string;
  name: string;
  description: string | null;
  tools: string | null;
  organization: string | null;
  year: string | null;
  authors: string | null;
  sourceUrl: string | null;
  starterKey?: string | null;
  fileUrl: string | null;
  fileName: string | null;
  imageUrl: string | null;
  secondaryImageUrl?: string | null;
  supportingDocuments?: { label: string; url: string }[];
  isPlaceholder?: boolean;
};

type ApiResponse = { configured: boolean; items: ContentItem[] };

type ContentSection = "certificates" | "skills" | "experience" | "awards" | "publications" | "publicwork";

function toContentItems(section: ContentSection, items: readonly RecognitionItem[] = []): ContentItem[] {
  return items.map((item, index) => ({
    id: `starter-${section}-${index}`,
    name: item.name,
    description: item.description,
    tools: null,
    organization: item.organization,
    year: item.year,
    authors: item.authors ?? null,
    sourceUrl: item.sourceUrl ?? null,
    starterKey: item.starterKey,
    imageUrl: item.imageUrl ?? null,
    secondaryImageUrl: item.secondaryImageUrl ?? null,
    supportingDocuments: item.supportingDocuments ?? [],
    fileUrl: item.fileUrl ?? null,
    fileName: item.fileName ?? null,
    isPlaceholder: item.isPlaceholder,
  }));
}

export function DynamicContentList({ section, fallbackItems }: { section: ContentSection; fallbackItems?: readonly RecognitionItem[] }) {
  const [state, setState] = useState<"loading" | "ready" | "error">(fallbackItems ? "ready" : "loading");
  const [data, setData] = useState<ApiResponse>({ configured: true, items: toContentItems(section, fallbackItems) });

  useEffect(() => {
    let active = true;
    fetch(`/api/content/?section=${section}`)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load this content.");
        return response.json();
      })
      .then((result: ApiResponse) => {
        if (!active) return;
        const starters = toContentItems(section, fallbackItems);
        if (section === "publications") result.items = result.items.filter((item) => item.starterKey !== "publications-3" && !item.sourceUrl?.includes("newtelegraphng.com/the-business-analyst-vs-product-led-analyst-understanding-the-shift-from-requirements-to-outcomes"));
        const normalizedName = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
        const remainingStarters = starters.filter((starter) => {
          const persisted = result.items.find((item) => item.starterKey === starter.starterKey)
            ?? (!starter.isPlaceholder
              ? result.items.find((item) => normalizedName(item.name) === normalizedName(starter.name))
              : undefined);
          return !persisted;
        });
        const items = result.items.map((saved) => {
          const starter = starters.find((candidate) => candidate.starterKey === saved.starterKey);
          if (!starter) return saved;
          return {
            ...saved,
            imageUrl: saved.imageUrl ?? starter.imageUrl ?? null,
            secondaryImageUrl: saved.secondaryImageUrl ?? starter.secondaryImageUrl ?? null,
            supportingDocuments: saved.supportingDocuments ?? starter.supportingDocuments ?? [],
            fileUrl: saved.fileUrl ?? starter.fileUrl ?? null,
            fileName: saved.fileName ?? starter.fileName ?? null,
            sourceUrl: saved.sourceUrl ?? starter.sourceUrl ?? null,
          };
        });
        items.push(...remainingStarters);
        setData({ ...result, items });
        setState("ready");
      })
      .catch(() => {
        if (active) setState(fallbackItems ? "ready" : "error");
      });
    return () => {
      active = false;
    };
  }, [fallbackItems, section]);

  if (state === "loading") {
    return <div className="grid gap-4 sm:grid-cols-2">{[0, 1].map((key) => <div key={key} className="h-40 animate-pulse rounded-3xl border border-line bg-surface" />)}</div>;
  }

  if (state === "error" || (!data.configured && !fallbackItems) || data.items.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {data.items.map((item) => (
        <article key={item.id} className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-paper shadow-card transition duration-300 hover:border-brand/25 hover:shadow-glow">
          {item.imageUrl ? (
            section === "awards" ? (
              <div className={item.secondaryImageUrl ? "grid grid-cols-2 gap-2 bg-surface p-2" : "bg-surface p-2"}>
                <AwardImagePreview src={item.imageUrl} alt={`${item.name} — award evidence`} />
                {item.secondaryImageUrl ? <AwardImagePreview src={item.secondaryImageUrl} alt={`${item.name} — additional certificate evidence`} /> : null}
              </div>
            ) : (
              <div className="relative aspect-[16/9] w-full bg-surface">
                <Image src={item.imageUrl} alt={item.name} fill sizes="(min-width: 640px) 400px, 100vw" className="object-cover" unoptimized />
              </div>
            )
          ) : null}
          <div className="flex flex-1 flex-col p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                {section === "awards" ? <Award size={19} /> : section === "publications" ? <BookOpen size={19} /> : <FileText size={19} />}
              </span>
              <div className="min-w-0 flex-1">
                {section === "awards" || section === "publicwork" || section === "publications" ? <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-brand">{section === "awards" ? (item.starterKey === "awards-0" || item.starterKey === "awards-1" ? "Award won" : "Award / recognition") : section === "publicwork" ? (item.sourceUrl?.includes("newtelegraphng.com/") ? "Authored article" : "Public contribution") : item.sourceUrl?.includes("disruptafrica.com/") ? "Guest profile" : item.sourceUrl?.includes("techtrends.africa/") ? "Multi-person feature" : "External press coverage"}</p> : null}
                <h3 className="text-lg font-semibold text-ink">{item.name}</h3>
                {item.organization || item.year ? <p className="mt-1 text-sm font-medium text-brand">{[item.organization, item.year].filter(Boolean).join(" · ")}</p> : null}
              </div>
              {item.isPlaceholder ? <span className="shrink-0 rounded-full border border-dashed border-accent/50 bg-accent/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-accent-foreground">Sample</span> : null}
            </div>
            {item.description ? <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p> : null}
            {item.authors ? <p className="mt-3 text-xs leading-5 text-muted"><span className="font-semibold text-ink">By: </span>{item.authors}</p> : null}
            {item.tools ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.tools.split(",").map((tool) => tool.trim()).filter(Boolean).map((tool) => (
                  <span key={tool} className="rounded-full bg-brand/10 px-2.5 py-1 text-xs font-medium text-brand">{tool}</span>
                ))}
              </div>
            ) : null}
            {item.fileUrl || item.sourceUrl || item.supportingDocuments?.length ? (
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4">
                {item.fileUrl?.startsWith("/downloads/") || (!item.fileUrl && item.fileName) ? (
                  <a href={item.fileUrl?.startsWith("/downloads/") ? item.fileUrl : "/downloads/#gated-documents"} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition hover:underline">
                    <FileText size={15} /> Request document by email <Download size={14} />
                  </a>
                ) : item.fileUrl ? (
                  <a href={item.fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition hover:underline">
                    <FileText size={15} /> View certificate image <ExternalLink size={14} />
                  </a>
                ) : null}
                {item.supportingDocuments?.map((document) => (
                  <a key={document.label} href={document.url.startsWith("/downloads/") ? document.url : "/downloads/#gated-documents"} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition hover:underline">
                    <FileText size={15} /> {document.label} · request by email <Download size={14} />
                  </a>
                ))}
                {item.sourceUrl ? (
                  <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition hover:underline">
                    <ExternalLink size={15} /> {section === "awards" ? (item.sourceUrl?.includes("blueprint.ng") ? "Press coverage" : "Award source") : "Read publication"}
                  </a>
                ) : null}
              </div>
            ) : item.isPlaceholder ? <p className="mt-4 border-t border-line pt-4 text-xs font-medium text-muted">Evidence or an official source can be attached when this entry is updated.</p> : null}
          </div>
        </article>
      ))}
    </div>
  );
}
