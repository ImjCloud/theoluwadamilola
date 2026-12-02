# Stage 13 — Private evidence register and publications

## Publications added to the recognition register

- TechTrends Africa — *The Human Thinking Behind Digital Transformation*.
- Disrupt Africa — *Beyond Project Delivery: Oluwadamilola Joseph and the Changing Face of Technology Project Management in Nigeria* (16 August 2024, based on the URL date).
- New Telegraph — *The Business Analyst vs. Product-Led Analyst: Understanding the Shift From Requirements to Outcomes* (publisher page indexed as 20 January 2025).

The New Telegraph page currently identifies its byline as “Oluwadamilare Joseph”, which differs from the portfolio owner's name. The link is included as supplied, but the author attribution should be confirmed or corrected with the publisher before the portfolio explicitly labels it as authored by Oluwadamilola Joseph. TechTrends' publication date was not established during this update and is intentionally left as “Publication date to confirm”.

## Private evidence register implementation

- Dedicated admin page: `/admin/evidence/`.
- Dedicated private bucket: `portfolio-private-evidence`.
- Admin-session-protected metadata list/create/update/delete endpoints.
- Admin-session-protected file upload and short-lived file preview endpoint.
- 20 MB maximum file size and extension/content signature checks for PDF, DOC/DOCX, JPG, PNG, WEBP, TXT, CSV and XLSX.
- Evidence metadata is not included in public API payloads or public pages.
- Audit events are written for create, update, upload, preview, download and delete operations.
- Seed plan records the owner's stated evidence position for dashboard, Signal, Product OS 2.0, DocFlow and WHT.

## Deployment requirement

Apply `supabase-portfolio-evidence.sql` to the intended Supabase project before using the register. It creates the evidence and audit tables, enables RLS, revokes direct anon/authenticated access, grants service-role access and provisions the private storage bucket. The source archive does not apply the migration to a live database. After deployment, test unauthorized list/create/upload/file requests and verify that public APIs cannot return evidence metadata or storage object names.

## Known limitation in this stage

The register currently supports record creation, secure upload, status/classification updates and private preview. A full editable metadata form, audit-history viewer, evidence search/filter UI, and confirmed end-to-end Supabase integration tests remain follow-on work. The initial seed rows are part of the SQL migration and become available only after it is applied.
