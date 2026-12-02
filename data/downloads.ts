export type DownloadCategory = "Resume" | "Case Studies" | "References";

export type DownloadMetadata = {
  title: string;
  description: string;
  category: DownloadCategory;
  featured?: boolean;
};

// Retained for backwards compatibility with older content records.
// New downloadable files must be uploaded through /admin/downloads and must never be placed in public/.
export const documentMetadata: Record<string, DownloadMetadata> = {
  "resume.pdf": {
    title: "Oluwadamilola Joseph, Resume",
    description: "Current Business Analyst and Agile Delivery Specialist resume, kept in sync with this site.",
    category: "Resume",
    featured: true,
  },
};
