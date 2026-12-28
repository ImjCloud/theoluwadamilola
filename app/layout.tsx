import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/newsreader";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileQuickActions } from "@/components/mobile-quick-actions";
import { GatedDownloads } from "@/components/gated-downloads";
import { siteConfig } from "@/data/site";
import { awards, publications } from "@/data/recognition";
import { getPublishedSiteContent } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPublishedSiteContent<{ title: string; description: string }>("seo");
  const title = seo.title || `${siteConfig.shortName} | ${siteConfig.title}`;
  const description = seo.description || siteConfig.description;
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: title, template: `%s | ${siteConfig.shortName}` },
    description,
    keywords: ["Digital Business Transformation", "Technology Transformation", "Business Analyst", "Digital Product Delivery", "Workflow Automation", "Process Improvement", "Product Operations", "SaaS", "Fintech", "UK"],
    openGraph: { type: "website", locale: "en_GB", siteName: siteConfig.shortName, title, description },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = { themeColor: "#071a1c", colorScheme: "light dark", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const navContent = await getPublishedSiteContent<{ items: { href: string; label: string }[] }>("navigation");
  const allowedNav = new Set(["/about/", "/experience/", "/projects/", "/skills/", "/recognition/", "/public-work/"]);
  const navigationItems = Array.isArray(navContent.items) ? navContent.items.filter((item) => item && allowedNav.has(item.href) && typeof item.label === "string" && item.label.trim()).slice(0, 6) : undefined;
  if (navigationItems && !navigationItems.some((item) => item.href === "/public-work/")) navigationItems.push({ href: "/public-work/", label: "Public Work" });
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.name,
    jobTitle: siteConfig.title,
    url: siteConfig.url,
    email: siteConfig.email,
    sameAs: [siteConfig.linkedin],
    knowsAbout: ["Business Analysis", "Agile Delivery", "Product Delivery", "Requirements Engineering", "Digital Transformation"],
    subjectOf: publications
      .filter((item) => item.sourceUrl && !item.isPlaceholder)
      .map((item) => ({ "@type": "NewsArticle", headline: item.name, publisher: { "@type": "Organization", name: item.organization }, url: item.sourceUrl })),
    address: { "@type": "PostalAddress", addressLocality: "Lagos", addressCountry: "NG" },
    award: awards
      .filter((item) => !item.isPlaceholder)
      .map((item) => `${item.name}, ${item.organization} (${item.year})`),
  };
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <body id="top">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();`,
          }}
        />
        <a href="#main-content" className="sr-only fixed left-4 top-4 z-[100] rounded-lg bg-ink px-4 py-3 text-paper focus:not-sr-only">Skip to content</a>
        <SiteHeader items={navigationItems} />
        <main id="main-content">{children}</main>
        <GatedDownloads showCatalogue={false} />
        <SiteFooter />
        <div aria-hidden="true" className="h-20 sm:hidden" />
        <MobileQuickActions />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      </body>
    </html>
  );
}
