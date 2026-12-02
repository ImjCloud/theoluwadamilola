-- Email-gated portfolio document delivery.
-- Apply once in Supabase SQL Editor. Existing buckets/tables are upgraded safely.
create extension if not exists pgcrypto;

create table if not exists public.portfolio_download_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text,
  description text not null default '',
  file_name text not null,
  storage_object text not null unique,
  source_bucket text,
  source_object text,
  mime_type text not null,
  file_size bigint not null check (file_size > 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Upgrade an earlier draft table if one was created before slug/provenance fields were added.
alter table public.portfolio_download_documents add column if not exists slug text;
alter table public.portfolio_download_documents add column if not exists source_bucket text;
alter table public.portfolio_download_documents add column if not exists source_object text;
update public.portfolio_download_documents
set slug = trim(both '-' from regexp_replace(lower(coalesce(title,'document')), '[^a-z0-9]+', '-', 'g')) || '-' || left(id::text, 8)
where slug is null or slug = '';
alter table public.portfolio_download_documents alter column slug set not null;
create unique index if not exists portfolio_download_documents_slug_uidx on public.portfolio_download_documents(slug);
create unique index if not exists portfolio_download_documents_source_uidx on public.portfolio_download_documents(source_bucket, source_object);

create table if not exists public.portfolio_download_requests (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.portfolio_download_documents(id) on delete restrict,
  email text not null,
  token_hash text not null unique,
  ip_hash text,
  status text not null default 'queued' check (status in ('queued','sent','failed','downloaded','expired')),
  provider_message_id text,
  requested_at timestamptz not null default now(),
  email_sent_at timestamptz,
  downloaded_at timestamptz,
  expires_at timestamptz not null,
  consent_version text not null,
  user_agent text
);
create index if not exists portfolio_download_requests_email_idx on public.portfolio_download_requests(email, requested_at desc);
create index if not exists portfolio_download_requests_ip_idx on public.portfolio_download_requests(ip_hash, requested_at desc);
create index if not exists portfolio_download_requests_document_idx on public.portfolio_download_requests(document_id, requested_at desc);
create index if not exists portfolio_download_requests_status_idx on public.portfolio_download_requests(status, requested_at desc);

create table if not exists public.portfolio_download_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references public.portfolio_download_requests(id) on delete set null,
  document_id uuid references public.portfolio_download_documents(id) on delete set null,
  event_type text not null check (event_type in ('requested','email_sent','email_failed','downloaded','expired')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists portfolio_download_events_created_idx on public.portfolio_download_events(created_at desc);
create index if not exists portfolio_download_events_document_idx on public.portfolio_download_events(document_id, created_at desc);

-- Atomic per-email and per-IP request limits; avoids read-before-write races.
create table if not exists public.portfolio_download_rate_limits (
  rate_key text primary key,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count >= 0),
  updated_at timestamptz not null default now()
);
alter table public.portfolio_download_rate_limits enable row level security;
revoke all on public.portfolio_download_rate_limits from anon, authenticated;
grant all on public.portfolio_download_rate_limits to service_role;

create or replace function public.portfolio_consume_download_limit(
  p_email text, p_ip_hash text default null, p_max_requests integer default 5, p_window_seconds integer default 3600
) returns boolean
language plpgsql security definer set search_path = public
as $$
declare
  v_key text;
  v_count integer;
  v_allowed boolean := true;
  v_keys text[] := array['email:' || md5(lower(trim(p_email)))];
begin
  if p_ip_hash is not null and p_ip_hash <> '' then
    v_keys := array_append(v_keys, 'ip:' || p_ip_hash);
  end if;
  delete from public.portfolio_download_rate_limits where updated_at < now() - interval '2 days';
  foreach v_key in array v_keys loop
    insert into public.portfolio_download_rate_limits(rate_key, window_started_at, request_count, updated_at)
    values(v_key, now(), 1, now())
    on conflict(rate_key) do update set
      request_count = case when public.portfolio_download_rate_limits.window_started_at <= now() - make_interval(secs => greatest(p_window_seconds, 1)) then 1 else public.portfolio_download_rate_limits.request_count + 1 end,
      window_started_at = case when public.portfolio_download_rate_limits.window_started_at <= now() - make_interval(secs => greatest(p_window_seconds, 1)) then now() else public.portfolio_download_rate_limits.window_started_at end,
      updated_at = now()
    returning request_count into v_count;
    if v_count > greatest(p_max_requests, 1) then v_allowed := false; end if;
  end loop;
  return v_allowed;
end;
$$;
revoke all on function public.portfolio_consume_download_limit(text,text,integer,integer) from public, anon, authenticated;
grant execute on function public.portfolio_consume_download_limit(text,text,integer,integer) to service_role;

alter table public.portfolio_download_documents enable row level security;
alter table public.portfolio_download_requests enable row level security;
alter table public.portfolio_download_events enable row level security;
revoke all on public.portfolio_download_documents from anon, authenticated;
revoke all on public.portfolio_download_requests from anon, authenticated;
revoke all on public.portfolio_download_events from anon, authenticated;
grant all on public.portfolio_download_documents to service_role;
grant all on public.portfolio_download_requests to service_role;
grant all on public.portfolio_download_events to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-downloads','portfolio-downloads',false,20971520,
  array['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','text/plain','application/zip'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
