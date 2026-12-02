# Portfolio deployment readiness checklist

The portfolio is a Next.js application with server-rendered pages, route handlers, private Supabase Storage and server-side database access. Deploy it to a host that supports the Next.js Node.js runtime. A static-only export is not compatible with the admin CMS.

## 1. Local prerequisites

- Node.js 20 or newer (use the current supported LTS release).
- npm version compatible with the lockfile.
- Access to the existing Supabase project.
- A long random `ADMIN_SECRET` (at least 32 random bytes).

## 2. Supabase

1. Review `supabase-portfolio-projects.sql` against the existing project's schema.
2. Run the migration in the Supabase SQL editor.
3. Confirm these buckets exist and are private:
   - `content-uploads`
   - `reference-letters`
4. Confirm the CMS tables have RLS enabled and are not granted to `anon` or `authenticated`; the application accesses them server-side using the service role.
5. Never expose `SUPABASE_SERVICE_ROLE_KEY` through a `NEXT_PUBLIC_` variable.

## 3. Server environment variables

Configure the following in `.env.local` for local work and in the selected host's encrypted environment-variable settings for deployment:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (only where a public client operation requires it)
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_SECRET`

Generate an admin secret locally, for example with `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`. Do not paste it into chat, commit it, or include it in screenshots. Add `.env.local` to no source archive or repository.

## 4. Install and validate

```bash
npm ci
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

Resolve all lint, type and build errors before deploying. A successful syntax-only transpilation is not a substitute for these checks.

## 5. Required smoke tests

- Public homepage, project pages, recognition, resume/downloads and contact routes load.
- Invalid admin password is rejected; valid login creates an HttpOnly session cookie.
- Admin pages remain locked after logout and after the eight-hour session expiry.
- Cross-origin admin mutations are rejected.
- Site content can be saved as draft, published, revised and restored.
- Project records can be created, edited, published, revised and restored.
- Private media uploads can be listed and previewed through short-lived signed URLs.
- Project media cannot be deleted while referenced by a project, project revision or site content.
- Profile evidence and reference letters remain manageable through their dedicated editors.
- Public pages do not reveal draft project or site-content records.

## 6. Host selection

Hosting is intentionally undecided. Choose a provider with first-class Next.js App Router support, Node.js route handlers, server environment variables, HTTPS/custom domains and request-body limits that accommodate the existing upload endpoints. Configure the host's WAF or durable rate-limiting feature for `/api/admin/session`; the in-process login throttle is not shared across serverless instances.

Do not describe the site as production-ready until the Supabase migration has been applied, the full local checks pass, and the deployed smoke tests succeed.


## Additional migration and CMS verification

1. Re-run the complete `supabase-portfolio-projects.sql` migration (safe `create if not exists` / `add column if not exists` statements are used) to add `portfolio_content_revisions` and confirm service-role-only access.
2. Test a project draft: create, preview, save unpublished, confirm it is absent from the public project list, then publish and confirm it appears.
3. Upload two images and one document to a project, reorder them, save, and confirm the order after reloading the editor.
4. Update a profile record, confirm a revision appears, restore it, and verify both the restored content and a new pre-restore snapshot. Test replacement of evidence files and confirm older snapshots retain valid file references.
5. Confirm project and profile record deletion behavior, including revision retention, before using the CMS with important content.


## Validation performed for the latest CMS increment

- TypeScript transpile-only syntax inspection: 88 `.ts` / `.tsx` files scanned; zero syntax diagnostics and zero transpiler crashes. This is not a semantic typecheck.
- `npm run generate:downloads`: passed.
- `npm ci --ignore-scripts --no-audit --no-fund` was attempted twice and timed out; an offline retry confirmed at least one package tarball (`zod-validation-error@4.0.2`) is not cached. Dependencies are therefore incomplete in this workspace.
- `npm run lint` could not run because the ESLint executable is not installed.
- `npm run build` could not run because the Next.js executable is not installed.
- No live Supabase connection or migration execution was available in this environment. Apply the SQL and run the deployment smoke tests above before treating the increment as production-verified.

6. Confirm publishing is blocked until the current draft has been previewed, and that any subsequent field or media edit requires a fresh preview.
