import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Award, FileImage, FileText, FolderKanban, MessageSquareQuote, UserRound, ShieldCheck } from "lucide-react";

export const metadata: Metadata = { title: "Portfolio administration", robots: { index: false, follow: false } };

const areas = [
  { href: "/admin/site/", title: "Site-wide content" , detail: "Homepage, About, Education, Services, Contact, navigation and SEO metadata.", icon: FileText },
  { href: "/admin/content/", title: "Profile records", detail: "Certificates, skills, experience, awards and publications, with evidence uploads and record version history.", icon: FileText },
  { href: "/admin/projects/", title: "Project case studies", detail: "Edit project case studies with guided fields, draft previews, ordered media galleries and version history.", icon: FolderKanban },
  { href: "/admin/downloads/", title: "Gated document downloads", detail: "Upload private documents, collect email requests, and track delivery and download activity.", icon: FileText },
  { href: "/admin/evidence/", title: "Private evidence register", detail: "Track confidential attestations, completion certificates, usage records and claim verification in a separate private storage area.", icon: ShieldCheck },
  { href: "/admin/media/", title: "Media library", detail: "Browse uploaded evidence, preview private assets and manage eligible project media.", icon: FileImage },
  { href: "/admin/references/", title: "Reference letters", detail: "Manage private reference documents and their public listing metadata.", icon: UserRound },
  { href: "/admin/testimonials/", title: "Testimonials", detail: "Review and moderate submitted testimonials before publication.", icon: MessageSquareQuote },
  { href: "/recognition/", title: "Public recognition page", detail: "Review the public awards and independent media coverage page.", icon: Award },
];

export default function AdminHomePage() {
  return <section className="container py-16 sm:py-20"><p className="eyebrow">Private workspace</p><h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-ink">Portfolio administration</h1><p className="mt-4 max-w-2xl text-base leading-7 text-muted">Manage public portfolio content and restricted supporting evidence in separate workspaces. Administrative pages are excluded from search indexing and require an authenticated admin session.</p><div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{areas.map(({href,title,detail,icon:Icon})=><Link key={href} href={href} className="group rounded-3xl border border-line bg-paper p-6 shadow-card transition hover:border-brand/30"><span className="grid size-11 place-items-center rounded-2xl bg-brand/10 text-brand"><Icon size={20}/></span><h2 className="mt-5 flex items-center gap-2 text-lg font-semibold text-ink">{title}<ArrowUpRight size={16} className="text-brand transition group-hover:translate-x-0.5 group-"/></h2><p className="mt-2 text-sm leading-6 text-muted">{detail}</p></Link>)}</div><div className="mt-10 rounded-3xl border border-amber-500/20 bg-amber-500/5 p-5 text-sm leading-6 text-muted"><strong className="text-ink">Publishing discipline:</strong> keep project status accurate, do not upload confidential client data, and only publish screenshots or documents that are cleared for public viewing. The site-wide content editor stores drafts, published content, revisions and audit events in Supabase. Public page overrides are enabled for homepage and the About, Education, Services and Contact page introductions.</div></section>;
}
