-- Private portfolio evidence register. Apply only after reviewing the target Supabase project.
create extension if not exists pgcrypto;

create table if not exists public.portfolio_evidence (
  id uuid primary key default gen_random_uuid(),
  evidence_code text not null unique,
  project_slug text,
  claim_title text not null,
  evidence_type text not null check (evidence_type in ('certificate','attestation','recommendation','acceptance','email','screenshot','report','usage_record','test_record','process_artefact','publication','other')),
  source_title text not null,
  source_date date,
  received_date timestamptz not null default now(),
  owner_or_attestor text,
  attestor_role_or_relationship text,
  contribution_scope text,
  verification_status text not null default 'owner-confirmed' check (verification_status in ('owner-confirmed','received-not-reviewed','inspected','corroborated','rejected','superseded')),
  confidentiality text not null default 'confidential' check (confidentiality in ('public-approved','anonymised','confidential','restricted')),
  storage_bucket text,
  storage_object text,
  public_summary text,
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint portfolio_evidence_storage_pair check ((storage_bucket is null) = (storage_object is null))
);

create index if not exists portfolio_evidence_project_idx on public.portfolio_evidence(project_slug);
create index if not exists portfolio_evidence_status_idx on public.portfolio_evidence(verification_status, confidentiality);

create table if not exists public.portfolio_evidence_audit (
  id uuid primary key default gen_random_uuid(),
  evidence_id uuid references public.portfolio_evidence(id) on delete set null,
  action text not null check (action in ('created','updated','viewed','downloaded','file_uploaded','file_replaced','deleted','status_changed')),
  actor text not null default 'admin-session',
  metadata jsonb,
  created_at timestamptz not null default now()
);
create index if not exists portfolio_evidence_audit_evidence_idx on public.portfolio_evidence_audit(evidence_id, created_at desc);

alter table public.portfolio_evidence enable row level security;
alter table public.portfolio_evidence_audit enable row level security;
revoke all on public.portfolio_evidence from anon, authenticated;
revoke all on public.portfolio_evidence_audit from anon, authenticated;
grant all on public.portfolio_evidence to service_role;
grant all on public.portfolio_evidence_audit to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-private-evidence', 'portfolio-private-evidence', false, 20971520,
  array['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','image/jpeg','image/png','image/webp','text/plain','text/csv','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Initial evidence register entries. These record the owner's stated evidence position;
-- no source document is represented as inspected until it is uploaded and reviewed.
insert into public.portfolio_evidence
(evidence_code, project_slug, claim_title, evidence_type, source_title, owner_or_attestor, attestor_role_or_relationship, verification_status, confidentiality, review_notes)
values
('DASH-IMG-001','executive-website-health-dashboard','The Executive Website Health Dashboard is fully functional and in use.','screenshot','Updated dashboard screenshots',null,null,'owner-confirmed','anonymised','Owner will add refreshed images through the CMS.'),
('DASH-EMAIL-001','executive-website-health-dashboard','Operational use and approvals for the dashboard.','email','Operational email trail',null,null,'owner-confirmed','confidential','Owner will add an appropriately redacted email trail.'),
('DASH-USE-001','executive-website-health-dashboard','The dashboard has been used operationally.','usage_record','Usage history from the CMS',null,null,'owner-confirmed','anonymised','Usage records to be added through the CMS.'),
('DASH-RPT-001','executive-website-health-dashboard','The dashboard produces operational reports.','report','Generated dashboard reports',null,null,'owner-confirmed','anonymised','Report examples to be added through the CMS.'),
('SIGNAL-USE-001','signal-professional-growth-workspace','Signal has been used privately to publish to the owner LinkedIn account for more than three weeks.','usage_record','Private LinkedIn publishing history',null,null,'owner-confirmed','anonymised','Functional private use confirmed by owner; not a commercial deployment.'),
('SIGNAL-UI-001','signal-professional-growth-workspace','Signal product interface and workflow capabilities.','screenshot','Signal product screenshots',null,null,'owner-confirmed','anonymised','Screenshots to be added after redaction review.'),
('POS-UAT-001','product-os-2','Product OS 2.0 is undergoing user acceptance testing and upgrades.','test_record','Product OS 2.0 UAT and upgrade records',null,null,'owner-confirmed','confidential','Current development stage is UAT and upgrade; concept and design decisions can be described separately.'),
('DOCFLOW-CTO-001','docflow-workflow-platform','Four client organisations are confirmed as using DocFlow.','attestation','CTO confirmation of four client organisations using DocFlow','Chief Technology Officer','CTO','owner-confirmed','restricted','Implementation documents are sensitive; owner plans to upload a CTO confirmation/attestation through the private CMS.'),
('DOCFLOW-CTO-002','docflow-workflow-platform','The owner''s contribution to DocFlow implementation and delivery.','recommendation','CTO recommendation and contribution attestation','Chief Technology Officer','CTO','owner-confirmed','restricted','Sensitive implementation artefacts will not be uploaded to public project media.'),
('WHT-COMP-001','pension-document-digitisation','The WHT receipt automation job was completed and has a fully signed job completion certificate.','certificate','Fully signed WHT job completion certificate',null,null,'owner-confirmed','restricted','Certificate exists and is held by the owner; it is confidential and is not being uploaded in this chat. Verification remains owner-confirmed until privately reviewed.')
on conflict (evidence_code) do nothing;
