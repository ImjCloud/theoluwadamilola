# Gated Document Delivery - Operations Runbook

## 1. Purpose

The gated-download workflow lets a visitor request an active portfolio document by email. The visitor receives a time-limited link that grants access to the requested private document.

The email link is a bearer credential. Anyone possessing a valid link may use it until it expires or is otherwise invalidated.

## 2. Visitor workflow

1. The visitor selects an active document.
2. The visitor provides an email address and required consent.
3. The server validates the request and applies request limits.
4. The server creates a random download token and stores its SHA-256 hash.
5. Resend sends the claim link to the supplied email address.
6. The recipient opens the link.
7. The server validates the token and expiry.
8. The server streams the document from private Supabase Storage.
9. The workflow records the relevant delivery and download events.

The raw token should not be stored as a database credential.

## 3. Administration

Open `/admin/downloads` after signing in.

The workspace supports:

- Uploading documents.
- Managing catalogue availability.
- Reviewing email requests and delivery activity.
- Reviewing download activity.
- Exporting supported records to CSV.

The current resume has been uploaded. Four additional planned documents remain outstanding.

Use the multi-file upload control to add multiple documents in one operation.

## 4. Required configuration

```env
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
ADMIN_SECRET=YOUR_LONG_RANDOM_SECRET
NEXT_PUBLIC_SITE_URL=https://YOUR-DEPLOYMENT-URL
RESEND_API_KEY=YOUR_RESEND_API_KEY
DOWNLOAD_EMAIL_FROM="Portfolio Downloads <downloads@YOUR-VERIFIED-DOMAIN>"
```

The download-delivery code currently reads `SUPABASE_SERVICE_ROLE_KEY` directly. Setting only `SUPABASE_SECRET_KEY` is not sufficient for this workflow.

Do not commit real credentials or paste them into public issue reports.

## 5. Storage and database

The `supabase-portfolio-downloads.sql` migration has been applied to the intended Supabase project.

The `portfolio-downloads` Storage bucket must remain private.

Do not copy gated documents into the public `public/` directory.

## 6. Request limiting

The workflow uses the database function `portfolio_consume_download_limit` for atomic request-limit consumption.

Verify that the function exists and behaves correctly in the target database. Do not replace this control with a read-before-write implementation, which can race under concurrent requests.

## 7. Operational verification

Test the following cases:

| Scenario | Expected behaviour |
|---|---|
| Valid email and active document | Request accepted |
| Malformed email | Request rejected |
| Missing required consent | Request rejected |
| Invalid document ID | Request rejected |
| Honeypot field populated | Request rejected |
| Request limit exceeded | Request rejected |
| Resend provider failure | Failure recorded |
| Valid unexpired token | Private document delivered |
| Expired token | Request rejected with HTTP 410 |
| Invalid token | Access rejected |
| Inactive document | New request rejected |
| Unauthenticated admin request | Access rejected |
| CSV export without admin access | Access rejected |

Confirm that successful file responses use appropriate private/no-store cache headers and attachment behaviour.

## 8. Email delivery status

Email delivery is not production-ready until:

- Resend API credentials are configured.
- The sender domain is verified.
- `DOWNLOAD_EMAIL_FROM` uses the verified sender.
- `NEXT_PUBLIC_SITE_URL` points to the deployed site.
- An end-to-end request and delivery test succeeds.

## 9. Privacy and retention

The download link is a bearer credential. Avoid sharing it in public channels or logs.

The current retention period for request and delivery records has not been formally defined. Establish a retention policy and implement it before treating long-term record retention as final.

Transactional document-delivery consent must not be treated as permission for unrelated marketing messages.

## 10. Incident handling

If delivery fails:

1. Check the recorded request and provider status.
2. Verify Resend credentials and sender verification.
3. Confirm the canonical site URL.
4. Confirm Supabase connectivity and service-role credentials.
5. Confirm the requested document is active and present in the private bucket.
6. Retry with a controlled test request after correcting the failure.

If a link is suspected to have been exposed, treat it as compromised and follow the application's token invalidation or expiry controls.
