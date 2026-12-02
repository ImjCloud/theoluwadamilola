import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminMediaLibrary } from "@/components/admin-media-library";
export const metadata: Metadata = { title: "Media library", robots: { index: false, follow: false } };
export default function AdminMediaPage() { return <section className="container py-14 sm:py-18"><Link href="/admin/" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-brand"><ArrowLeft size={15}/> Administration</Link><p className="eyebrow mt-8">Private workspace</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.04em] text-ink">Media library</h1><p className="mt-3 max-w-2xl leading-7 text-muted">Browse uploaded portfolio evidence and project assets, preview private files and copy short-lived preview links. Deletion is restricted to prevent breaking published records.</p><div className="mt-9"><AdminMediaLibrary/></div></section>; }
