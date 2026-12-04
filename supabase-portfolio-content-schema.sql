-- Profile content schema alignment for the portfolio admin API.
-- Apply once to the intended Supabase project. All additions are nullable so
-- existing content rows and uploaded media references remain unchanged.
--
-- Adds metadata fields used by the current admin API:
-- organization, year, authors, source_url and starter_key.
alter table public.content_items
  add column if not exists organization text,
  add column if not exists year text,
  add column if not exists authors text,
  add column if not exists source_url text,
  add column if not exists starter_key text;

-- Align allowed content sections with the current admin API.
alter table public.content_items
  drop constraint if exists content_items_section_check;

alter table public.content_items
  add constraint content_items_section_check
  check (section in (
    'certificates',
    'skills',
    'experience',
    'awards',
    'publications',
    'publicwork'
  ));

-- Starter records must be unique when a starter key is supplied.
create unique index if not exists content_items_starter_key_unique
  on public.content_items (starter_key)
  where starter_key is not null;

-- Refresh PostgREST so the new columns and constraint are visible to the API.
notify pgrst, 'reload schema';
