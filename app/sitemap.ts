import type { MetadataRoute } from "next";

import { projects } from "@/data/projects";
import { siteConfig } from "@/data/site";
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "about",
    "resume",
    "experience",
    "projects",
    "skills",
    "certifications",
    "education",
    "services",
    "testimonials",
    "references",
    "contact",
    "downloads",
    "recognition",
    "public-work",
  ];

  return [
    ...paths.map((path) => {
      const changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] =
        path === "" ? "weekly" : "monthly";

      return {
        url: new URL(path ? `/${path}/` : "/", siteConfig.url).href,
        lastModified: new Date(),
        changeFrequency,
        priority: path === "" ? 1 : 0.7,
      };
    }),

    ...projects.map((project) => ({
      url: new URL(`/projects/${project.slug}/`, siteConfig.url).href,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
  ];
}