# Portfolio CMS - Administration and Operations

## 1. Purpose

This guide describes the portfolio administration workspaces, authentication model, data dependencies and operational boundaries.

Administrative pages are intended for the site owner.

## 2. Administrative workspaces

| Workspace | Purpose |
|---|---|
| `/admin/content` | Manage certificates, skills, experience, awards and publications |
| `/admin/projects` | Manage project records, drafts, publication and project history |
| `/admin/media` | Manage supported media assets and previews |
| `/admin/site` | Manage profile, homepage, education, services, contact, navigation and SEO content |
| `/admin/references` | Manage professional reference content |
| `/admin/testimonials` | Manage testimonial records |
| `/admin/downloads` | Manage the private document catalogue and delivery activity |
| `/admin/evidence` | Evidence-register workspace, subject to its migration and access verification |

Available controls depend on the configured services and database schema.

## 3. Authentication and access

The administrative area uses a single-owner authentication model.

The current implementation includes:

- Server-side password verification.
- Signed, HTTP-only session cookies.
- Secure cookies in production.
- An eight-hour session lifetime.
- Same-origin checks for unsafe API requests.
- An in-process login throttle.

The login throttle is not shared across serverless instances. Configure hosting-provider rate limiting or a WAF for durable protection.

This is a single-owner access gate, not an organisation-wide SSO system.

Set `ADMIN_SECRET` to a strong random value of at least 32 bytes. Never commit it or expose it to browser code. Rotating it invalidates existing sessions.

## 4. Environment variables

The application uses Supabase credentials and administrative secrets on the server.

Relevant variables include:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_SECRET`
- `NEXT_PUBLIC_SITE_URL`

The shared Supabase helpers support newer key names and legacy aliases. The download-delivery implementation still directly requires `SUPABASE_SERVICE_ROLE_KEY`; configure it even if `SUPABASE_SECRET_KEY` is also present.

Never use service-role credentials in client-side components.

See `.env.example` for the current configuration template.

## 5. Database and storage dependencies

The following SQL files are the repository's database setup and alignment scripts. A file being present in GitHub is not proof that it has been applied to a Supabase project.

| File | Purpose | Live project status (imjblack) |
|---|---|---|
| `supabase-portfolio-downloads.sql` | Email-gated document delivery tables, rate limits and private bucket | Applied |
| `supabase-portfolio-projects.sql` | Project CMS, site-content CMS, revisions and audit tables | Applied |
| `supabase-portfolio-evidence.sql` | Private evidence register, audit table and evidence bucket | Applied |
| `supabase-portfolio-content-schema.sql` | Adds profile-content metadata fields and aligns supported content sections | Applied |

The live project was checked on 4 December 2026. The project and evidence tables have row-level security enabled; direct table access is revoked from `anon` and `authenticated`, with server-side access granted to `service_role`.

### Storage buckets

The following buckets were confirmed to exist and be private:

- `portfolio-downloads`
- `portfolio-private-evidence`
- `content-uploads`
- `reference-letters`

The evidence bucket has a 20 MB upload limit. Verify each bucket's MIME restrictions and the application's authenticated retrieval path before changing its configuration or using it for sensitive material.

### Applying schema changes

Apply SQL files only to the intended Supabase project, after reviewing the target and checking whether the migration is already recorded. The profile-content alignment script is idempotent: it adds nullable metadata columns, replaces the section check constraint with the six sections supported by the current admin API, creates a partial unique index for non-null starter keys, and requests a PostgREST schema reload.

Do not rerun older SQL files blindly against production. Review their statements first, especially any `ON CONFLICT DO UPDATE` clauses that change Storage bucket settings.

## 6. Content and project management

The CMS supports content editing and project administration.

Where implemented, revision and restoration controls provide a way to recover earlier content or project versions.

Before publishing changes:

1. Review the edited content.
2. Check supporting media.
3. Confirm the intended publication state.
4. Verify the public-facing page after saving.
5. Confirm that private material is not exposed through public routes.

## 7. Media and evidence security

Do not assume that every media-management route is suitable for confidential evidence.

In particular, the project media retrieval route `/api/projects/media/[name]` is not an administrative authentication boundary for confidential evidence.

Use only verified private storage and authenticated retrieval paths for sensitive supporting documents.

## 8. Operational checks

Before relying on an administrative feature:

- Confirm the relevant Supabase migration is applied.
- Confirm the required tables and policies exist.
- Confirm the expected Storage bucket is private.
- Verify owner authentication.
- Test upload, preview, update and delete operations.
- Verify that unauthorised requests are rejected.
- Confirm that private documents cannot be accessed through public URLs.

## 9. Related documentation

- [Project README](./README.md)
- [Deployment readiness](./DEPLOYMENT_READINESS.md)
- [Gated downloads runbook](./docs/GATED_DOWNLOADS_RUNBOOK.md)
