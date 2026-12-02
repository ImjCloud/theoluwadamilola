-- Run once in the Supabase SQL editor to enable database-backed project publishing.
-- The table is private: all reads and writes are performed server-side with the service role.
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  payload jsonb not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.portfolio_projects enable row level security;
revoke all on public.portfolio_projects from anon, authenticated;
grant all on public.portfolio_projects to service_role;

create index if not exists portfolio_projects_published_updated_idx
  on public.portfolio_projects (published, updated_at desc);

-- Site-wide content CMS: private records, historical snapshots and audit trail.
create table if not exists public.portfolio_site_content (
  id uuid primary key default gen_random_uuid(),
  content_key text not null unique check (content_key ~ '^[a-z][a-z0-9-]{1,48}$'),
  title text not null,
  payload jsonb not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.portfolio_site_content enable row level security;
revoke all on public.portfolio_site_content from anon, authenticated;
grant all on public.portfolio_site_content to service_role;

create table if not exists public.portfolio_site_content_revisions (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null,
  content_key text not null,
  payload jsonb not null,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.portfolio_site_content_revisions enable row level security;
revoke all on public.portfolio_site_content_revisions from anon, authenticated;
grant all on public.portfolio_site_content_revisions to service_role;
create index if not exists portfolio_site_content_revisions_key_created_idx on public.portfolio_site_content_revisions(content_key, created_at desc);

create table if not exists public.portfolio_site_content_audit (
  id uuid primary key default gen_random_uuid(),
  content_key text not null,
  action text not null check (action in ('created','updated')),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.portfolio_site_content_audit enable row level security;
revoke all on public.portfolio_site_content_audit from anon, authenticated;
grant all on public.portfolio_site_content_audit to service_role;
create index if not exists portfolio_site_content_audit_created_idx on public.portfolio_site_content_audit(created_at desc);

-- CMS history improvements: retain the title with each snapshot and record restores.
alter table public.portfolio_site_content_revisions add column if not exists title text;
alter table public.portfolio_site_content_audit drop constraint if exists portfolio_site_content_audit_action_check;
alter table public.portfolio_site_content_audit add constraint portfolio_site_content_audit_action_check check (action in ('created','updated','restored'));

-- Keep evidence files private; application API routes issue time-limited signed URLs.
insert into storage.buckets (id, name, public)
values ('reference-letters', 'reference-letters', false), ('content-uploads', 'content-uploads', false)
on conflict (id) do update set public = false;

-- Project case-study version history and audit trail.
create table if not exists public.portfolio_project_revisions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null,
  slug text not null,
  title text not null,
  payload jsonb not null,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.portfolio_project_revisions enable row level security;
revoke all on public.portfolio_project_revisions from anon, authenticated;
grant all on public.portfolio_project_revisions to service_role;
create index if not exists portfolio_project_revisions_project_created_idx on public.portfolio_project_revisions(project_id, created_at desc);

create table if not exists public.portfolio_project_audit (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null,
  slug text not null,
  action text not null check (action in ('created','updated','restored','deleted')),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.portfolio_project_audit enable row level security;
revoke all on public.portfolio_project_audit from anon, authenticated;
grant all on public.portfolio_project_audit to service_role;
alter table public.portfolio_project_audit drop constraint if exists portfolio_project_audit_action_check;
alter table public.portfolio_project_audit add constraint portfolio_project_audit_action_check check (action in ('created','updated','restored','deleted'));
create index if not exists portfolio_project_audit_created_idx on public.portfolio_project_audit(created_at desc);

-- Profile content history: snapshots preserve record fields and evidence object names.
-- Run this migration before enabling profile-record restore in the admin workspace.
create table if not exists public.portfolio_content_revisions (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null,
  section text not null,
  name text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.portfolio_content_revisions enable row level security;
revoke all on public.portfolio_content_revisions from anon, authenticated;
grant all on public.portfolio_content_revisions to service_role;
create index if not exists portfolio_content_revisions_item_created_idx
  on public.portfolio_content_revisions(content_id, created_at desc);
