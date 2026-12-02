# Deployment Readiness

## Current position

The portfolio repository is connected to the Vercel project, with `main` as the production branch.

**A production deployment and production smoke-test cycle have not yet been confirmed.**

The application should not be treated as production-ready until the outstanding configuration, migration and verification steps below are complete.

## 1. Local validation

The following checks passed during the previous local validation cycle:

| Check | Recorded result |
|---|---|
| `npm run lint` | Passed; zero errors and two image-related warnings |
| `npx tsc --noEmit` | Passed |
| `npm run build` | Passed |
| `npm run check:gated` | Passed |

Repeat these checks after any application-code changes before deployment.

## 2. Hosting

- Hosting provider: Vercel
- Project: `theoluwadamilola`
- Repository: `ImjCloud/theoluwadamilola`
- Production branch: `main`
- Project connection: configured
- Production deployment: not yet confirmed

No custom domain has been configured. Use the assigned Vercel deployment URL initially, then update `NEXT_PUBLIC_SITE_URL` to the canonical production URL.

## 3. Supabase

The intended Supabase project is configured and its dashboard was confirmed healthy.

| Item | Status |
|---|---|
| Supabase project connection | Confirmed |
| Gated-download SQL migration | Applied |
| Project CMS migration | Application not confirmed |
| Evidence-register migration | Application not confirmed |
| Private document bucket | Used by gated downloads; verify policy before launch |

Verify the outstanding migrations and their RLS and Storage policies before relying on those features.

## 4. Environment variables

Configure the required variables in Vercel for the appropriate deployment environments.

At minimum, review:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_SECRET`
- `NEXT_PUBLIC_SITE_URL`
- `RESEND_API_KEY`
- `DOWNLOAD_EMAIL_FROM`

The download-delivery implementation directly requires `SUPABASE_SERVICE_ROLE_KEY`.

Keep server-side secrets out of client-side code and source control. Use `.env.example` as the configuration reference.

## 5. Email delivery

Resend has not yet been configured and verified for production delivery.

Before activating gated email delivery:

1. Configure `RESEND_API_KEY`.
2. Verify the sending domain with Resend.
3. Configure `DOWNLOAD_EMAIL_FROM` using the verified sender.
4. Configure the canonical `NEXT_PUBLIC_SITE_URL`.
5. Request a document using a real test email address.
6. Confirm delivery, token validation and successful download.

A custom domain is not required to begin using the assigned Vercel URL, but the sender domain must satisfy Resend's verification requirements.

## 6. Private document catalogue

The current resume has been uploaded successfully.

Four other planned PDF documents remain to be uploaded.

Use the `/admin/downloads` workspace and its multi-file upload capability. Confirm each document's title, availability and successful retrieval.

Keep the local `private-migration` folder out of Git.

## 7. Production smoke tests

After deployment, verify:

- Homepage, profile and navigation.
- Project pages and supporting media.
- Responsive layouts and browser console.
- Admin login and logout.
- Rejection of unauthorised administrative requests.
- Content and project editing where the required migrations are applied.
- Private document catalogue.
- Email request and delivery.
- Valid, expired and invalid download tokens.
- Private file delivery and response headers.
- Rate limiting and failure handling.
- Contact and testimonial workflows where enabled.

Record actual results rather than marking untested features as passed.

## 8. Launch gate

Production launch should wait until:

- [ ] Vercel environment variables are configured.
- [ ] Supabase migrations required by enabled features are verified.
- [ ] Storage policies are checked.
- [ ] Resend is configured if gated email delivery is being launched.
- [ ] Remaining document uploads are completed or intentionally deferred.
- [ ] Production deployment succeeds.
- [ ] Production smoke tests pass.
- [ ] No secrets or private documents are committed to the repository.

## 9. Operational follow-up

Define a document-retention period, review administrative rate limiting, and periodically verify private Storage policies and email delivery records.
