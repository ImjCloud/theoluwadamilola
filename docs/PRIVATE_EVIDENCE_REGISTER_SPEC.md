# Private Evidence Register — CMS implementation specification

## Objective

Add a restricted evidence register to the existing portfolio CMS. It is separate from public project case-study content and is intended to hold confidential corroboration, evidence metadata and private source files.

## Security finding in the current codebase

The existing project-media upload route requires an admin session, but its retrieval route (`/api/projects/media/[name]`) does not require an admin session and issues a signed storage URL. Project media is therefore unsuitable for sensitive evidence. Do not upload CTO attestations, client documents, job completion certificates, email trails or other restricted files through the existing public project-media field.

The current storage helper already supports private Supabase buckets and short-lived signed URLs. The evidence feature should use a dedicated bucket and authenticated API routes that call `checkAdminSecret` for every list, create, update, upload, preview/download and delete operation.

## Data model

### `portfolio_evidence`

- `id` UUID primary key
- `evidence_code` text unique, e.g. `DOCFLOW-ATT-001`
- `project_slug` text nullable (allows cross-project or career evidence)
- `claim_title` text — the precise claim supported
- `evidence_type` text — certificate, attestation, recommendation, acceptance, email, screenshot, report, usage record, test record, process artefact, other
- `source_title` text
- `source_date` date nullable
- `received_date` timestamptz
- `owner_or_attestor` text nullable
- `attestor_role_or_relationship` text nullable
- `contribution_scope` text nullable
- `verification_status` text — owner-confirmed, received-not-reviewed, inspected, corroborated, rejected, superseded
- `confidentiality` text — public-approved, anonymised, confidential, restricted
- `storage_bucket` text nullable
- `storage_object` text nullable
- `public_summary` text nullable — only approved non-sensitive summary
- `review_notes` text nullable
- `created_at`, `updated_at` timestamptz

### `portfolio_evidence_audit`

- `id` UUID primary key
- `evidence_id` UUID
- `action` text — created, updated, viewed, downloaded, file_replaced, deleted, status_changed
- `actor` text — admin session identifier or server-side actor label; never store the admin secret
- `metadata` jsonb nullable — non-sensitive action context only
- `created_at` timestamptz

## Storage

- Create a dedicated private bucket: `portfolio-private-evidence`.
- Keep bucket public flag `false`.
- Use random object names; do not use client names, personal names, certificate numbers or other sensitive values in object paths.
- Enforce file-size and MIME/signature validation on upload.
- Allow common evidence formats only where needed: PDF, DOCX, DOC, JPG, PNG, WEBP, CSV, XLSX, TXT.
- Generate short-lived signed URLs only after a valid admin session is checked.
- Never store signed URLs in the database; store bucket and object key only.
- Never include restricted evidence object keys in public project JSON, public CMS payloads, sitemap data or page metadata.

## API routes

Suggested routes:
- `GET /api/evidence/admin` — list evidence metadata; admin session required.
- `POST /api/evidence/admin` — create metadata record; admin session required.
- `PATCH /api/evidence/admin` — update metadata/status; admin session required.
- `DELETE /api/evidence/admin` — delete record/file with explicit confirmation; admin session required.
- `POST /api/evidence/admin/upload` — validate and upload file; admin session required.
- `GET /api/evidence/admin/file/[id]` — verify admin session, look up object server-side, generate short-lived signed URL and stream/redirect; admin session required.

Do not create a public evidence route. Public pages receive only curated text from the existing public project content.

## CMS interface

Add an `Evidence Register` section to `/admin` with:
- Search and filters by project, evidence type, confidentiality and verification status.
- Create/edit form for metadata.
- Secure upload control.
- Admin-only preview/download action.
- Verification status and review notes.
- Explicit public-summary field, default blank.
- Audit history.
- Clear warning that public project media is not the place for confidential source documents.

## Claim-to-evidence relationship

A single evidence record should support one or more claims. For the first iteration, `claim_title` can be a precise text field. A later enhancement can introduce a separate `portfolio_evidence_claims` join table if multiple claims per source become common.

## Initial register seed plan

| Evidence code | Project | Evidence item | Initial status | Confidentiality |
|---|---|---|---|---|
| DASH-IMG-001 | Executive Website Health Dashboard | Updated dashboard screenshots | Awaiting upload | Anonymised / public-approved after review |
| DASH-EMAIL-001 | Executive Website Health Dashboard | Approval and operational email trail | Awaiting upload | Confidential until reviewed |
| DASH-USE-001 | Executive Website Health Dashboard | Usage/run history | Awaiting upload | Anonymised |
| DASH-RPT-001 | Executive Website Health Dashboard | Generated report examples | Awaiting upload | Anonymised / public-approved after review |
| SIGNAL-USE-001 | Signal | Redacted evidence of 3+ weeks of personal LinkedIn publishing use | Owner-confirmed; upload pending | Anonymised |
| SIGNAL-UI-001 | Signal | Redacted product screenshots | Awaiting upload | Public-approved after review |
| POS-UAT-001 | Product OS 2.0 | UAT scenarios and execution records | Awaiting upload | Confidential until reviewed |
| POS-CHANGE-001 | Product OS 2.0 | Upgrade/change log | Awaiting upload | Anonymised |
| DOCFLOW-CTO-001 | DocFlow | CTO confirmation of four client organisations using the platform | Owner-confirmed; attestation pending | Restricted |
| DOCFLOW-CTO-002 | DocFlow | CTO recommendation/attestation of personal contribution | Owner-confirmed; attestation pending | Restricted |
| WHT-COMP-001 | WHT receipt automation | Fully signed job completion certificate | Owner-confirmed; not inspected here | Restricted; not uploaded |

## Verification semantics

- `owner-confirmed`: asserted by the project owner; source has not been inspected.
- `received-not-reviewed`: uploaded and retained; not yet examined.
- `inspected`: source was opened and checked for relevance, date and scope.
- `corroborated`: supported by additional independent or complementary evidence.
- `rejected`: does not support the associated claim or has material issues.
- `superseded`: replaced by a newer or more authoritative record.

## Implementation sequence

1. Add SQL migration for evidence metadata and audit tables; enable RLS and revoke direct anon/authenticated access; grant service-role access only.
2. Add dedicated private bucket migration.
3. Add server-side evidence storage helper and authenticated routes.
4. Add CMS evidence register interface and secure file actions.
5. Add tests for unauthenticated access, wrong-origin writes, file type/size validation, signed URL expiry, object-key disclosure, audit records and deletion.
6. Add initial metadata records only after migration and CMS feature are deployed.
7. Review existing project-media references and retain them only for material explicitly approved for public display.

## Deployment gate

The evidence register is not complete until the SQL migration has been applied to the connected Supabase project, the private bucket exists, authenticated routes are deployed, and access tests confirm that unauthenticated requests cannot list or retrieve evidence. Creating the source files alone does not complete this gate.
