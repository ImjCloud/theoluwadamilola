import type { Metadata } from "next";
import { AdminDownloadsPanel } from "@/components/admin-downloads-panel";
export const metadata: Metadata = { title: "Download analytics", robots: { index: false, follow: false } };
export default function AdminDownloadsPage(){return <section className="container py-16 sm:py-20"><p className="eyebrow">Private workspace</p><h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-ink">Document downloads</h1><p className="mt-4 max-w-2xl text-base leading-7 text-muted">Manage private documents and review who requested each document, email delivery status and recorded downloads.</p><div className="mt-10"><AdminDownloadsPanel/></div></section>}
