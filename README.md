# Oluwadamilola John Joseph, Portfolio & CV

A Next.js 16 portfolio and CV for a Business Analyst and Agile Delivery Specialist. Built with TypeScript, Tailwind CSS 4, Framer Motion and Lucide icons.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production build

```bash
npm run build
npm start
```

Standard Next.js app (server-rendered, not a static export), so it deploys cleanly to Vercel or Netlify.

## Code quality

```bash
npm run lint
```

Linting uses the ESLint CLI with Next.js Core Web Vitals and TypeScript rules.

Styling uses Tailwind CSS 4's CSS-first theme in `app/globals.css`; the PostCSS integration is configured in `postcss.config.mjs`. Tailwind 4 targets modern browsers (Safari 16.4+, Chrome 111+, Firefox 128+).

## Content

- Personal details, experience, skills, certifications, education, leadership, contact facts: `data/site.ts`
- Primary navigation excludes Contact because the persistent “Let’s Talk” action already links to the contact page.
- Case studies: `data/projects.ts`
- Awards and media-recognition content: `data/recognition.ts` (award records and independent press coverage)
- Download delivery: `/admin/downloads`, `components/gated-downloads.tsx`, `app/api/download-requests/`, and `supabase-portfolio-downloads.sql`

The Awards & Publications page is linked from the main navigation and homepage and included in the sitemap. It includes the 2024 Nigeria Technology Awards recognition, the 2025 Titans of Tech Awards recognition, and the supplied Independent Newspaper and Blueprint coverage links. The 2024 NiTA award entry includes the certificate, the corrected winning notification dated 28 October 2024, and the nomination notification dated 1 September 2024. The 2025 Titans of Tech entry includes the trophy and certificate images.

## Downloads

1. Do not put downloadable documents in `public/`; Next.js serves that folder without email capture.
2. Upload new documents through `/admin/downloads`, which stores them in the private `portfolio-downloads` bucket.
3. Run the public asset check as part of `npm run build`; it fails if a PDF, office document or ZIP is placed under `public/`.
4. Existing CMS/reference documents can be copied into the gated catalogue using the admin migration action.

## Live visitor counter

A small floating badge in the hero (next to the "Focus" badge, visible on tablet/desktop) shows a running count of site visits.

**1. Create the table and counting function.** Supabase SQL Editor:

```sql
create table public.site_stats (
  id int primary key,
  visits bigint not null default 0,
  constraint single_row check (id = 1)
);

insert into public.site_stats (id, visits) values (1, 0);

create or replace function public.increment_visits()
returns bigint
language plpgsql
security definer
as $$
declare
  new_count bigint;
begin
  update public.site_stats set visits = visits + 1 where id = 1 returning visits into new_count;
  return new_count;
end;
$$;

alter table public.site_stats enable row level security;

create policy "Public can read site stats"
  on public.site_stats for select
  to public
  using (true);

grant execute on function public.increment_visits() to anon;
```

**2. Done.** No new environment variables needed.

**Honest limitation**: this counts once per browser session (so refreshing or navigating between pages doesn't inflate it), but since it has to be callable by any visitor with no login, a determined person could still call the increment endpoint directly and inflate the number. That's an accepted trade-off for a lightweight counter like this, not a real analytics platform, if you need tamper-proof numbers later, a proper analytics service (Vercel Analytics, Plausible, etc.) is the right tool instead.

## Contact form

Falls back to opening the visitor's email client (`mailto:`) by default. To receive submissions directly:

1. Create a free account at [web3forms.com](https://web3forms.com) and get an access key.
2. Set `NEXT_PUBLIC_WEB3FORMS_KEY` in your environment.
3. Redeploy. The form now POSTs to Web3Forms instead of opening mail.

Update `data/site.ts` with a real `calendlyUrl` to show a "Book a call directly" button on `/contact`, and edit the contact-page availability note in the Site Content editor to reflect current opportunities and work-authorisation requirements.

## Testimonials / recommendation system (Supabase)

A real, moderated recommendation system: visitors submit a rating and recommendation, it is held for review, and only appears publicly once approved. No sample or fabricated testimonials are included, the section is honestly empty until real ones are approved.

**1. Create a Supabase project** (free tier is enough) at [supabase.com](https://supabase.com).

**2. Run this SQL** in the Supabase SQL editor to create the table and lock it down with row-level security:

```sql
create extension if not exists "pgcrypto";

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  role text,
  company text,
  linkedin_url text,
  rating int not null check (rating between 1 and 5),
  recommendation text not null,
  email text,
  approved boolean not null default false
);

alter table public.testimonials enable row level security;

-- Anyone can submit a new testimonial (always starts unapproved).
create policy "Public can insert testimonials"
  on public.testimonials for insert
  to anon
  with check (approved = false);

-- Anyone can read only testimonials that have been approved.
create policy "Public can read approved testimonials"
  on public.testimonials for select
  to anon
  using (approved = true);

-- No public update or delete policy is created, so only the service role
-- (used by the admin API routes below) can approve or remove submissions.
```

**3. Set these environment variables** (Project Settings > API in Supabase for the URL and keys):

| Variable | Where to find it | Exposed to browser? |
|---|---|---|
| `SUPABASE_URL` | Project URL | No, server-only |
| `SUPABASE_ANON_KEY` | `anon` `public` key | No, server-only (used inside API routes, never sent to the client) |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role` key | No, server-only, keep this secret |
| `ADMIN_SECRET` | Any password you choose | No, server-only |

**4. Moderate submissions** by visiting `/admin/testimonials` on your deployed site, entering the `ADMIN_SECRET` you set, and approving or rejecting each pending recommendation. The page is excluded from search engines and sitemaps. The password is exchanged for a signed, eight-hour HttpOnly cookie; the secret is not retained in browser storage or sent with subsequent API calls. This is a single-owner gate, not enterprise SSO. Keep the secret private and use HTTPS.

**Spam protection included:** a hidden honeypot field on the form (bots that fill every input trip it and are silently ignored) plus server-side validation of field lengths and the rating range. For heavier spam traffic later, consider adding Cloudflare Turnstile or hCaptcha to the form.

Until these environment variables are set, the Testimonials section shows an honest "not connected yet" message instead of erroring.

## Uploadable content (Certificates, Skills, Work Experience, Awards, Publications)

A single admin page at `/admin/content` (same `ADMIN_SECRET` as the other two admin pages) lets you add a certificate, skill, work experience, award or publication with a name, description, publisher/awarding-body details, official source URL, and optional evidence document or image. Awards and publications appear on `/recognition`; uploaded evidence is served using short-lived signed links from the private `content-uploads` bucket.

Testimonials and References aren't in this same form, they already have their own purpose-built flows (`/admin/testimonials` for moderated visitor submissions, `/admin/references` for PDF letters), and the content page will point you to those if you pick either from the dropdown, rather than duplicating the same data in two places.

**1. Create the table.** Supabase SQL Editor:

```sql
create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  section text not null check (section in ('certificates','skills','experience','awards','publications')),
  name text not null,
  description text,
  tools text,
  organization text,
  year text,
  authors text,
  source_url text,
  file_name text,
  image_name text,
  starter_key text,
  display_order int not null default 0
);

create unique index content_items_starter_key_unique
  on public.content_items (section, starter_key)
  where starter_key is not null;

alter table public.content_items enable row level security;

create policy "Public can read content items"
  on public.content_items for select
  to public
  using (true);
```

For an existing `content_items` table, run this migration in Supabase SQL Editor before using the Awards or Publications admin options:

```sql
alter table public.content_items
  add column if not exists organization text,
  add column if not exists year text,
  add column if not exists authors text,
  add column if not exists source_url text,
  add column if not exists starter_key text;

alter table public.content_items
  drop constraint if exists content_items_section_check;

alter table public.content_items
  add constraint content_items_section_check
  check (section in ('certificates','skills','experience','awards','publications'));

create unique index if not exists content_items_starter_key_unique
  on public.content_items (section, starter_key)
  where starter_key is not null;
```

No public insert policy is needed, every write goes through the admin API route using your service role key, the same pattern as the testimonials moderation and reference letters features.

**2. Create the storage bucket.** Supabase dashboard → **Storage** → **New bucket** → name it exactly `content-uploads` → leave "Public bucket" unchecked → Create.

**3. Done.** No new environment variables are needed; this reuses `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `ADMIN_SECRET`. The current admin session uses a signed HttpOnly cookie.

**Manage recognition entries.** After the database migration and private bucket are set up, open `/admin/content`, unlock it with `ADMIN_SECRET`, and choose Awards or Publications. Edit the existing entries or use **Edit sample** to promote one of the starter cards, including the supplied NiTA award, into an editable database record. Add the title, year/date, awarding body or publisher, author contribution for publications, optional official URL, description, and evidence document or image. Uploaded award images have a click-to-open full-size preview on `/recognition`; documents remain separately viewable. Replacing evidence keeps the existing file unless a replacement upload succeeds; deleting a record removes its uploaded evidence. Starter records use stable keys so editing a title does not create a duplicate public sample. The sample copy is still editable in `data/recognition.ts` for local/source-managed changes.

## Reference letters (Supabase Storage)

Reference-letter files remain in private storage. The public `/references` page does not expose signed file URLs; migrate eligible files into the email-gated catalogue before visitors can request them.

**1. Create a Storage bucket.** In your Supabase dashboard: **Storage** (left sidebar) → **New bucket** → name it exactly `reference-letters` → leave **Public bucket** unchecked (keep it private) → Create.

Reference-letter storage remains private. The gated-download workflow uses a separate private bucket and delivers files through the server after validating a time-limited email token. Public APIs must never return signed document URLs.

**2. Upload letters** at `/admin/references`, same `ADMIN_SECRET` password as the testimonials admin page. PDF, JPG, PNG or WEBP, up to 10MB per file.

**3. Done.** Reference letters remain private. Use `/admin/downloads` → **Import existing private documents** to copy eligible PDFs into the email-gated catalogue.

## Skills

The Skills page and data (`data/site.ts` -> `skillGroups`) intentionally only lists tools and methods that are actually on the CV. UK BA/Agile job ads frequently list BPMN, UML, SAFe, PRINCE2, Azure DevOps, GitHub, Visio, Draw.io, Figma, RAID logs, RACI, and similar. None were added here because they aren't evidenced on the resume, claiming them risks a bad moment in an interview. If any of these are genuinely familiar (even briefly used), add them to the relevant group in `data/site.ts` with an honest label, the pattern for marking something still developing is already there (see the `(in progress)` suffix handling in `components/skills-panel.tsx`).

## SEO

- `app/layout.tsx` sets Open Graph, Twitter Card, JSON-LD (`Person`) metadata and a canonical URL.
- `app/opengraph-image.tsx` generates the social preview image at build time (no external image dependency).
- `app/sitemap.ts` and `app/robots.ts` are wired up and exclude `/admin` and `/api` from crawling.
- Set `NEXT_PUBLIC_SITE_URL` to your real production domain once deployed.

## Deploy to Vercel

1. Push the repository to GitHub, GitLab or Bitbucket.
2. Import it in Vercel (auto-detects Next.js).
3. Set `NEXT_PUBLIC_SITE_URL`, and optionally `NEXT_PUBLIC_WEB3FORMS_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_SECRET`.
4. Deploy.

## Performance & accessibility, honestly

Image optimization is enabled (Vercel/Netlify both support Next's image pipeline), animations respect `prefers-reduced-motion`, there's a skip-to-content link, visible focus rings, and semantic landmarks throughout. This is a solid good-faith pass, not a certified WCAG 2.2 AA audit or a verified Lighthouse score, neither can be produced without running real audit tooling against a live deployment, which is worth doing once this is deployed.

## Notes on images

No stock photography or invented product screenshots. The only photo is the real headshot provided (`public/images/profile/oluwadamilola.png`), used in the hero and About page. Project covers are original SVG/gradient artwork generated in code. If real product screenshots become available later, drop them into `public/images/projects/` and swap them into `components/project-cover.tsx`.


## Project case studies and portfolio CMS (16 November 2026)

The project library now includes the Executive Website Health Dashboard (owner-confirmed operational use from 3 November 2026), Product OS 2.0 (in development) and Signal (source implementation reviewed; external runtime integrations not independently verified). Each case study separates implemented work from unverified outcomes.

Private administration is available at `/admin`. See `README_PORTFOLIO_CMS.md` for Supabase project-editor setup and `supabase-portfolio-projects.sql` for the optional project-content table migration. The existing content, reference and testimonial administration routes remain available.


## Email-gated document delivery

All downloadable documents use the email-gated catalogue. Static PDFs have been removed from `public/` and staged in `private-migration/` for upload. New documents uploaded through `/admin/downloads` are stored in the private Supabase Storage bucket `portfolio-downloads`. Visitors choose a document, enter an email address, accept the delivery notice, and receive a private seven-day download link. The claim endpoint streams the file from private storage; it does not issue a public or reusable Storage URL.

### Setup

1. Apply `supabase-portfolio-downloads.sql` in the Supabase SQL Editor. It creates the private document catalogue, request ledger, event ledger, indexes, locked-down RLS policies, and private Storage bucket.
2. Configure `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_SECRET`, and `NEXT_PUBLIC_SITE_URL` on the server. Do not expose the service-role key through a `NEXT_PUBLIC_` variable.
3. Verify a sending domain in Resend, then set `RESEND_API_KEY` and `DOWNLOAD_EMAIL_FROM` (for example, `Portfolio Downloads <downloads@your-verified-domain>`).
4. Deploy/restart the application and open `/admin/downloads`. Unlock with the existing admin session, upload a document, and enable/disable it from the catalogue.
5. Use the multi-file uploader at `/admin/downloads` to upload all five PDFs from `private-migration/`. Titles are generated from filenames (Current Resume, Extended Resume, NiTA 2024 Award Certificate, NiTA 2024 Winning Notification, NiTA 2024 Nomination Notification).
6. Use “Import existing private documents” to migrate eligible files from the existing CMS and reference-letter buckets. Review the imported/skipped/error counts.
7. Open `/downloads` and test each document using an inbox you control. Confirm the email arrives, the link expires after seven days, the file downloads, and the admin activity record updates.
8. After confirming all five static PDFs are present in the catalogue, delete the local `private-migration/*.pdf` staging files. They are excluded from Git and must never be copied back into `public/`.

### Included controls

- Email syntax validation and explicit delivery/record-keeping consent.
- Hidden honeypot field and a basic limit of five requests per email/IP combination per hour.
- Random, hashed, seven-day claim tokens; raw tokens are sent only by email and are not stored in the database.
- Private bucket retrieval through a server route, with attachment headers and no-store caching.
- Request, email-sent, email-failed, download, and expiry event records.
- Admin-only catalogue, latest 500 request records, document enable/disable, and CSV export (up to 10,000 requests).
- File size capped at 20 MB, extension allow-list and basic file-signature checks.

### Important migration boundary

The source package removes all five existing static PDFs from `public/`; the files are staged locally in `private-migration/` and ignored by Git until uploaded to Supabase. The public CMS/download APIs no longer return signed URLs for document files. CMS images remain previewable. Existing CMS, project-media and reference-letter files are migrated by the admin action, which copies eligible files into the gated bucket and records their source object for idempotency. Do not claim live delivery is active until the database migration, private bucket, Resend sender and document uploads are configured and tested. A private GitHub repository does not make deployed public assets private.

The request limiter uses a database RPC to atomically enforce per-email and per-IP hourly limits. Monitor volume and review retention settings before a high-traffic launch. Email delivery depends on Resend account/domain verification and configured environment variables. The feature cannot send real email or retrieve private files until Supabase and Resend are configured.
