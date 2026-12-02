"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Project } from "@/data/projects";
import { ProjectCard } from "@/components/project-card";

export function ProjectsExplorer({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => ["All", ...Array.from(new Set(projects.map((p) => p.category)))], [projects]);
  const visible = projects.filter((p) => {
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || [p.title, p.summary, p.role, ...p.tools].join(" ").toLowerCase().includes(q);
    return matchesQuery && (category === "All" || p.category === category);
  });

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={category === c} className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${category === c ? "border-brand bg-brand text-brand-foreground" : "border-line bg-paper text-muted hover:border-brand/40 hover:text-ink"}`}>{c}</button>
          ))}
        </div>
        <label className="relative block w-full lg:w-72">
          <span className="sr-only">Search projects</span>
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by tool, role or topic" className="w-full rounded-full border border-line bg-paper py-2.5 pl-10 pr-4 text-sm text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20" />
        </label>
      </div>
      <p className="mt-5 text-sm text-muted" aria-live="polite">{visible.length} of {projects.length} projects</p>
      {visible.length ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">{visible.map((p) => <ProjectCard key={p.slug} project={p} />)}</div>
      ) : (
        <div className="mt-6 rounded-3xl border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">No projects match. Try a different tool or clear the filter.</div>
      )}
    </div>
  );
}
