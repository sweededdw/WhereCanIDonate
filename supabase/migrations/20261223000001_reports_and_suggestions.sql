-- 1 of 3: save what visitors send.
--
-- Two tables: "Report a problem" (on every place page) and "Suggest a place"
-- (/suggest). Anyone can send one. Nobody can read them through the site's
-- public key: you read them in the Table Editor now, and in /admin once
-- file 2 is run.
--
-- Run in the Supabase SQL editor (SQL Editor > New query > paste > Run).
-- Safe to run twice.

-- ---------------------------------------------------------------------------
-- Reports: something on a listing is wrong.
-- ---------------------------------------------------------------------------
create table if not exists public.reports (
  id            uuid primary key default gen_random_uuid(),
  -- The place's id on the site, as in /places/<id>. Plain text for now:
  -- the listings still live in the repo's JSON, not in Supabase.
  location_id   text not null check (char_length(location_id) between 1 and 200),
  location_name text check (char_length(location_name) <= 300),
  kind          text not null check (kind in ('closed', 'wrong_hours', 'not_accepting', 'other')),
  message       text check (char_length(message) <= 2000),
  -- Yours to set while you check it.
  status        text not null default 'new' check (status in ('new', 'checking', 'fixed', 'dismissed')),
  admin_note    text,
  created_at    timestamptz not null default now(),
  resolved_at   timestamptz
);

create index if not exists reports_status_created_idx on public.reports (status, created_at desc);
create index if not exists reports_location_idx on public.reports (location_id);

-- ---------------------------------------------------------------------------
-- Suggestions: a place or drive we don't list yet.
-- Columns follow the fields on /suggest.
-- ---------------------------------------------------------------------------
create table if not exists public.suggestions (
  id          uuid primary key default gen_random_uuid(),
  role        text not null check (role in ('donor', 'organizer')),
  name        text not null check (char_length(name) between 1 and 300),
  address     text check (char_length(address) <= 300),
  town        text check (char_length(town) <= 100),
  takes       text check (char_length(takes) <= 2000),
  turns_away  text check (char_length(turns_away) <= 2000),
  methods     text[] not null default '{}'
              check (methods <@ array['drop_off', 'bin', 'appointment', 'free_pickup', 'paid_pickup', 'mail', 'drive', 'fridge']::text[]),
  source_url  text check (char_length(source_url) <= 1000),
  email       text check (email is null or (char_length(email) <= 320 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  status      text not null default 'new' check (status in ('new', 'checking', 'added', 'dismissed')),
  admin_note  text,
  created_at  timestamptz not null default now(),
  -- The form asks organizations for an email so you can write back.
  constraint organizer_needs_email check (role <> 'organizer' or email is not null)
);

create index if not exists suggestions_status_created_idx on public.suggestions (status, created_at desc);

-- ---------------------------------------------------------------------------
-- Who can do what.
-- Row level security is on, so a table is closed unless a policy opens it.
-- The public key can only add new rows, and only as 'new' with no admin
-- fields filled in. It cannot read, change or delete anything.
-- In the app, insert without .select() so it doesn't try to read the row back.
-- ---------------------------------------------------------------------------
alter table public.reports enable row level security;
alter table public.suggestions enable row level security;

revoke all on public.reports, public.suggestions from anon, authenticated;
grant insert on public.reports, public.suggestions to anon, authenticated;

drop policy if exists "Anyone can send a report" on public.reports;
create policy "Anyone can send a report"
  on public.reports for insert
  to anon, authenticated
  with check (status = 'new' and admin_note is null and resolved_at is null);

drop policy if exists "Anyone can suggest a place" on public.suggestions;
create policy "Anyone can suggest a place"
  on public.suggestions for insert
  to anon, authenticated
  with check (status = 'new' and admin_note is null);
