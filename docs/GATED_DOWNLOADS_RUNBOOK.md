# Gated downloads runbook

## User journey
1. Visitor selects an active private document and supplies an email.
2. Visitor explicitly consents to processing needed for delivery and activity records.
3. Server validates input, checks the request limit, creates a random token, and stores only its SHA-256 hash.
4. Resend sends the claim URL to the supplied address.
5. The recipient opens the link. The server validates token and expiry, retrieves the file from the private `portfolio-downloads` bucket, streams it as an attachment, and records the event.

The emailed link is a bearer credential. Anyone who receives or is forwarded the email can use it until expiry. Treat inbox access accordingly.

## Admin
- `/admin/downloads`: upload documents, disable/enable catalogue entries, inspect request/delivery/download activity, and export CSV.
- Existing portfolio admin authentication is reused; no separate admin password or session system is introduced.
- Only the service-role key can access the new tables and private bucket.

## Environment
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_SECRET`
- `NEXT_PUBLIC_SITE_URL`
- `RESEND_API_KEY`
- `DOWNLOAD_EMAIL_FROM`

## Operational checks
- Confirm `portfolio-downloads` is private in Supabase Storage.
- Confirm the sender domain is verified in Resend.
- Confirm an inactive document cannot be requested.
- Confirm malformed email, missing consent, invalid document ID, honeypot submission, and rate-limit cases are rejected/handled.
- Confirm the raw token is absent from database records.
- Confirm expired tokens return HTTP 410.
- Confirm download responses use attachment disposition and `Cache-Control: private, no-store`.
- Confirm email provider failure marks the request failed and creates an event.
- Confirm admin routes reject unauthenticated requests.
- Confirm CSV export requires the admin session.

## Known limits / follow-up
- The current five-per-hour limiter is read-before-write and can race under concurrent traffic. Use an atomic database function or managed limiter before a high-volume launch.
- Request activity is currently retained indefinitely; define a retention period and implement deletion/anonymisation before public launch.
- No unsubscribe function is needed for transactional delivery because the workflow does not subscribe visitors to marketing. Do not repurpose these addresses for marketing without separate consent.
- Static PDFs have been removed from `public/` and staged in the local-only `private-migration/` folder. Upload all five files through `/admin/downloads` after configuration. The folder is excluded from Git.
- Use the admin “Import existing private documents” action to copy eligible CMS uploads and reference-letter files from their existing private buckets into the gated catalogue. Public APIs no longer return signed document URLs; CMS images remain previewable.
- Admin UI currently shows the latest 500 requests and CSV exports up to 10,000 records. Event history is retained in the event table.


## Data use and privacy boundary
- Email addresses are collected only to fulfil the selected document request and maintain the related delivery/download record. The form does not subscribe visitors to marketing.
- Do not use these records for newsletters or unrelated outreach without a separate consent flow.
- Define and implement a retention/deletion schedule before broad public launch; current request/event records have no automated retention job.
- The emailed link is a bearer credential and can be forwarded. It expires after seven days but is reusable until expiry.
