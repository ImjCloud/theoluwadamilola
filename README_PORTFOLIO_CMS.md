# Portfolio CMS and secure administration

## Admin authentication

All `/admin/*` pages use the same single-owner login. The password is checked server-side and exchanged for a signed, eight-hour `HttpOnly`, `Secure` (production), `SameSite=Strict` cookie. The browser no longer stores or sends `ADMIN_SECRET` in `sessionStorage` or request headers. Unsafe admin API requests require a same-origin `Origin` header. Login attempts are throttled in-process (five failures per 15-minute window); use the hosting provider's WAF/rate-limiting feature for a durable cross-instance limit. This is a single-owner gate, not multi-user identity management or an identity provider.

Use a strong random `ADMIN_SECRET` of at least 32 random bytes. Rotate it by changing the deployment environment variable; existing signed sessions then become invalid. Never add the secret or Supabase service key to source control, client-side variables, screenshots or public HTML.

## Admin workspaces

- `/admin/content` — certificates, skills, experience, awards and publications, with supporting uploads.
- `/admin/projects` — database-backed project records, draft/publish state, media uploads and project version history/restore.
- `/admin/media` — browse uploaded assets across private Storage buckets, preview via short-lived signed URLs, upload project media and remove unreferenced project-media files. Profile evidence and reference-letter deletion stays in its record-specific editor to protect listings.
- `/admin/site` — homepage, About, Education, Services, Contact, navigation labels/order for the five existing permitted routes and global SEO/social content. The navigation CMS is connected to the public site header; only existing permitted routes can be used. The global design system remains code-managed.
- `/admin/references` — reference-letter file management.
- `/admin/testimonials` — testimonial moderation.

The site editor keeps the last 30 revisions per content key in its history view. Restoring a revision first snapshots the current version, restores the selected payload and publication state, and writes an audit event. Project records now snapshot the previous payload before updates and support restoring a saved version. Profile evidence records still do not have a revision/rollback workflow.

## Supabase setup

The project already uses Supabase REST and Storage directly; no Supabase SDK dependency is required. Copy `.env.example` to a local `.env.local` for local development and configure the same values as server-side environment variables in the chosen host:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (only where public client operations require it)
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only; never `NEXT_PUBLIC_`)
- `ADMIN_SECRET` (long random value)

Run `supabase-portfolio-projects.sql` in the existing Supabase project's SQL editor. The migration is written with `IF NOT EXISTS`/upsert statements for repeatability; review it against any existing custom schema before applying. It creates private project/content/revision/audit tables, including project case-study history and audit records, and ensures the `reference-letters` and `content-uploads` Storage buckets are private. Admin APIs and server components use the service role key; never expose it to the browser. The migration has not been executed against the user's Supabase project from this workspace.

## Local validation and deployment

1. Install the locked dependencies with `npm ci`.
2. Set the environment variables in `.env.local` (do not commit it).
3. Apply the SQL migration in Supabase and confirm both Storage buckets are private.
4. Run `npm run lint` and `npx tsc --noEmit`.
5. Run `npm run build`, then `npm run start` and test public routes and all five admin workspaces.
6. Test login, invalid password, cookie expiry, logout, blocked cross-origin mutation, file upload/signed retrieval, draft invisibility, publish visibility, site-content revision restore, project revision restore and safe media deletion.
7. Deploy the repository to the selected host and configure the same server-side environment variables there. Use a custom domain with HTTPS before using admin tools.

Hosting is intentionally provider-neutral at this stage. The project is a Next.js application and should be deployed to a host with Node.js/Next.js runtime support for route handlers, server components and file upload API routes. A static-only export is not suitable for this CMS architecture.

## Current boundaries and evidence rules

- Executive Website Health Dashboard: approved and in operational use since 3 November 2026 (owner-confirmed).
- Product OS 2.0: in development; do not mark production-ready until runtime, database, security and end-to-end checks are complete.
- Signal: keep live OAuth, LinkedIn publishing and external provider integrations labelled unverified until tested in the deployed environment.
- Do not add unsupported business-impact metrics or expose private client records, credentials, personal data or unapproved screenshots in public project content.
- The CMS is not a full visual website builder. Navigation labels and order are editable for the five permitted existing routes; route creation and the site-wide design system remain source-controlled. The media library provides cross-bucket browsing and preview; record-linked profile evidence and reference letters must be removed through their respective editors. Project history is database-backed after the migration is applied.


## Project and profile editing improvements (16 November 2026)

- Project case studies now have a guided editor for title, slug, category, period, role, overview, problem, approach, outcome, evidence headline, tools and deliverables. Advanced JSON remains available for optional structured sections, evidence notes, limitations and custom fields.
- The project editor includes an editorial draft preview and ordered media management. Uploaded images/documents can be moved up/down in the case-study gallery or removed from the draft before saving. The preview is an editorial preview, not a pixel-perfect public-page renderer.
- Profile records now create private revision snapshots before updates and deletions. Existing records can view and restore earlier snapshots; the current record is snapshotted before a restore. Run the updated SQL migration to create `portfolio_content_revisions`.
- Replaced profile evidence objects are retained so earlier revision snapshots do not point to immediately deleted files. Review the private Media Library periodically for orphaned uploads before manual cleanup.
- Revision restoration currently requires the original profile record to still exist. Deleted profile records are retained as snapshots for reference but do not yet have a one-click recreate action.

- Source-managed starter case studies are now listed in the project editor. Opening one creates a database-backed override on save; existing overrides replace the baseline by slug. Unpublishing an override hides that project from the public list rather than exposing the source baseline.

- Publishing requires previewing the current draft first. Any subsequent content or media edit clears the preview acknowledgement and requires a fresh preview before publication.

## Private evidence register

The restricted evidence register is available at `/admin/evidence/`. It is intentionally separate from public project media and profile uploads. Before use, apply `supabase-portfolio-evidence.sql` to the target Supabase project. This migration creates the evidence metadata/audit tables, enables RLS, revokes direct anon/authenticated access, grants service-role access and provisions the private `portfolio-private-evidence` bucket.

The register supports evidence record creation, private file upload, status/confidentiality updates and admin-only short-lived file preview. Files are limited to 20MB and supported document/image/spreadsheet/text formats. Do not upload sensitive evidence through the general Media Library or public project media. Live database deployment and access-control tests are still required before confidential evidence is uploaded.
