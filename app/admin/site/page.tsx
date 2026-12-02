import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminSiteContentPanel } from "@/components/admin-site-content-panel";
export const metadata: Metadata = { title: "Site content editor", robots: { index: false, follow: false } };
export default function AdminSitePage() { return <section className="container py-14 sm:py-18"><Link href="/admin/" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-brand"><ArrowLeft size={15}/> Administration</Link><p className="eyebrow mt-8">Private workspace</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.04em] text-ink">Site-wide content</h1><p className="mt-3 max-w-2xl leading-7 text-muted">Manage homepage, profile, education, services, contact, navigation and metadata content. Drafts remain private until explicitly published.</p><div className="mt-9"><AdminSiteContentPanel/></div></section>; }
