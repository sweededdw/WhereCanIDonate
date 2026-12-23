-- 3 of 3: the listings themselves (organizations, places, what they take).
--
-- Not needed yet: the site still reads its listings from the JSON files in
-- the repo. Run this when you're ready to move them into Supabase. It only
-- creates empty tables; filling them takes an import script (not written yet).
--
-- Run after files 1 and 2 (it uses is_admin() from file 2). Safe to run twice.
--
-- Shapes follow today's data (web/src/lib/search.ts, data/organizations.json):
-- text ids like "bikes-not-bombs", pins precise to an address, a town or a
-- whole region, four item conditions and eight ways to give.
--
-- Everyone can read listings. Only admins can change them.

-- PostGIS, for "places within N miles" searches.
create extension if not exists postgis with schema extensions;

-- Keeps updated_at current on every edit.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Organizations: the group behind one or more places.
-- ---------------------------------------------------------------------------
create table if not exists public.organizations (
  id            text primary key check (id ~ '^[a-z0-9-]+$'),
  name          text not null,
  type          text not null default 'nonprofit' check (type in ('nonprofit', 'government', 'for_profit', 'community')),
  website       text,
  phone         text,
  email         text,
  ein           text,
  mission_blurb text,
  logo_url      text,
  wishlist_url  text,
  -- Every page read for this organization.
  sources       text[] not null default '{}',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Locations: a place to give (a store, a bin, a fridge) or a region-wide
-- service with no place to go (mail-in, pickup across the metro).
-- ---------------------------------------------------------------------------
create table if not exists public.locations (
  id             text primary key check (id ~ '^[a-z0-9-]+$'),
  org_id         text not null references public.organizations (id) on delete cascade,
  name           text,
  address        text,
  cities         text[] not null default '{}',
  zip            text check (zip is null or zip ~ '^\d{5}$'),
  geom           extensions.geography (Point, 4326),
  -- address: pinned at the street address. town: pinned at the town or ZIP.
  -- region: serves an area, no pin to drive to.
  precision      text not null default 'address' check (precision in ('address', 'town', 'region')),
  location_type  text check (location_type in ('store', 'bin', 'warehouse', 'office', 'fridge', 'virtual')),
  is_active      boolean not null default true,
  phone          text,
  email          text,
  website        text,
  hours_note     text,
  fee_note       text,
  notes          text,
  -- Seasonal places: only open between these dates (year ignored by the app).
  season_from    date,
  season_to      date,
  source_url     text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint pinned_unless_region check (precision = 'region' or geom is not null)
);

create index if not exists locations_geom_idx on public.locations using gist (geom);
create index if not exists locations_org_idx on public.locations (org_id);
create index if not exists locations_zip_idx on public.locations (zip);

-- ---------------------------------------------------------------------------
-- Categories: the tree of things people give (clothing > kids > outerwear).
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id         text primary key check (id ~ '^[a-z0-9-]+$'),
  name       text not null,
  parent_id  text references public.categories (id) on delete set null,
  kind       text not null default 'goods' check (kind in ('goods', 'money', 'body', 'time_skill_space')),
  status     text not null default 'live' check (status in ('live', 'planned')),
  sort_order int not null default 0
);

create index if not exists categories_parent_idx on public.categories (parent_id);

-- Other words people type for a category: "onesie" -> baby clothing.
create table if not exists public.item_aliases (
  id          uuid primary key default gen_random_uuid(),
  category_id text not null references public.categories (id) on delete cascade,
  alias       text not null check (alias = lower(trim(alias)) and alias <> '')
);

create unique index if not exists item_aliases_alias_idx on public.item_aliases (alias, category_id);

-- ---------------------------------------------------------------------------
-- Acceptance rules: does this place (or every place of this org) take this
-- category, and in what condition? "Car seats must be new."
-- ---------------------------------------------------------------------------
create table if not exists public.acceptance_rules (
  id            uuid primary key default gen_random_uuid(),
  location_id   text references public.locations (id) on delete cascade,
  org_id        text references public.organizations (id) on delete cascade,
  category_id   text not null references public.categories (id) on delete cascade,
  accepts       boolean not null default true,
  min_condition text check (min_condition in ('new', 'like_new', 'used', 'worn')),
  notes         text,
  constraint rule_for_one_place_or_org check ((location_id is null) <> (org_id is null))
);

create index if not exists acceptance_rules_location_idx on public.acceptance_rules (location_id);
create index if not exists acceptance_rules_org_idx on public.acceptance_rules (org_id);
create index if not exists acceptance_rules_category_idx on public.acceptance_rules (category_id);

-- ---------------------------------------------------------------------------
-- How people give at a location, and where pickup reaches.
-- ---------------------------------------------------------------------------
create table if not exists public.donation_methods (
  id           uuid primary key default gen_random_uuid(),
  location_id  text not null references public.locations (id) on delete cascade,
  method       text not null check (method in ('drop_off', 'bin', 'appointment', 'free_pickup', 'paid_pickup', 'mail', 'drive', 'fridge')),
  booking_url  text,
  service_zips text[] not null default '{}',
  unique (location_id, method)
);

-- ---------------------------------------------------------------------------
-- Opening hours. day_of_week: 0 Sunday to 6 Saturday, as in JavaScript.
-- ---------------------------------------------------------------------------
create table if not exists public.hours (
  id          uuid primary key default gen_random_uuid(),
  location_id text not null references public.locations (id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  opens       time not null,
  closes      time not null,
  valid_from  date,
  valid_to    date,
  constraint closes_after_opens check (closes > opens)
);

create index if not exists hours_location_idx on public.hours (location_id);

-- ---------------------------------------------------------------------------
-- Needed now: what a group says it's short on, in its own words.
-- ---------------------------------------------------------------------------
create table if not exists public.needs (
  id          uuid primary key default gen_random_uuid(),
  location_id text references public.locations (id) on delete cascade,
  org_id      text references public.organizations (id) on delete cascade,
  category_id text references public.categories (id) on delete set null,
  item_text   text not null,
  urgency     text not null default 'normal' check (urgency in ('normal', 'high')),
  valid_from  date,
  valid_to    date,
  source_url  text,
  noted_at    date not null default current_date,
  constraint need_for_one_place_or_org check ((location_id is null) <> (org_id is null))
);

create index if not exists needs_org_idx on public.needs (org_id);
create index if not exists needs_location_idx on public.needs (location_id);

-- ---------------------------------------------------------------------------
-- Seasonal drives (Coats for Kids and the like).
-- ---------------------------------------------------------------------------
create table if not exists public.drives (
  id           uuid primary key default gen_random_uuid(),
  org_id       text not null references public.organizations (id) on delete cascade,
  name         text not null,
  starts_on    date not null,
  ends_on      date not null,
  category_ids text[] not null default '{}',
  description  text,
  url          text,
  constraint ends_after_start check (ends_on >= starts_on)
);

create index if not exists drives_dates_idx on public.drives (starts_on, ends_on);

-- ---------------------------------------------------------------------------
-- Themed kits (phase 2): a set of categories that groups take together.
-- ---------------------------------------------------------------------------
create table if not exists public.kits (
  id                  text primary key check (id ~ '^[a-z0-9-]+$'),
  name                text not null,
  description         text,
  category_ids        text[] not null default '{}',
  accepting_org_ids   text[] not null default '{}'
);

-- ---------------------------------------------------------------------------
-- Verifications: each time someone checks a listing. The site shows the
-- latest as "Checked <date>"; re-check anything older than 90 days.
-- ---------------------------------------------------------------------------
create table if not exists public.verifications (
  id          uuid primary key default gen_random_uuid(),
  location_id text not null references public.locations (id) on delete cascade,
  verified_at date not null default current_date,
  method      text not null check (method in ('phone', 'website', 'visit', 'org_claimed')),
  verified_by uuid references auth.users (id) on delete set null,
  source_url  text,
  notes       text
);

create index if not exists verifications_location_idx on public.verifications (location_id, verified_at desc);

-- reports.location_id stays plain text, not a foreign key: reports can name
-- any place on the site, whether or not it has been imported here yet.

-- updated_at triggers.
drop trigger if exists organizations_updated_at on public.organizations;
create trigger organizations_updated_at before update on public.organizations
  for each row execute function public.set_updated_at();

drop trigger if exists locations_updated_at on public.locations;
create trigger locations_updated_at before update on public.locations
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Search: active places that take a category, nearest first, within N miles.
-- Region-wide services come last with no distance.
--   select * from public.places_near(42.3505, -71.1565, 'books', 10);
-- ---------------------------------------------------------------------------
create or replace function public.places_near(
  lat double precision,
  lng double precision,
  category text,
  max_miles double precision default 10
)
returns table (
  location_id text,
  org_id      text,
  org_name    text,
  name        text,
  address     text,
  cities      text[],
  miles       double precision
)
language sql
stable
set search_path = ''
as $$
  with origin as (
    select extensions.st_setsrid(extensions.st_makepoint(lng, lat), 4326)::extensions.geography as g
  )
  select
    l.id,
    o.id,
    o.name,
    l.name,
    l.address,
    l.cities,
    case when l.geom is null then null
         else round((extensions.st_distance(l.geom, origin.g) / 1609.344)::numeric, 1)::double precision
    end as miles
  from public.locations l
  join public.organizations o on o.id = l.org_id
  cross join origin
  where l.is_active
    and exists (
      select 1 from public.acceptance_rules r
      where r.category_id = category
        and r.accepts
        and (r.location_id = l.id or r.org_id = l.org_id)
    )
    and not exists (
      select 1 from public.acceptance_rules r
      where r.category_id = category
        and not r.accepts
        and (r.location_id = l.id or r.org_id = l.org_id)
    )
    and (
      l.precision = 'region'
      or extensions.st_dwithin(l.geom, origin.g, max_miles * 1609.344)
    )
  order by (l.precision = 'region'), miles nulls last, o.name;
$$;

grant execute on function public.places_near(double precision, double precision, text, double precision) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Who can do what: everyone reads, admins write.
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'organizations', 'locations', 'categories', 'item_aliases', 'acceptance_rules',
    'donation_methods', 'hours', 'needs', 'drives', 'kits', 'verifications'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);

    execute format('drop policy if exists "Everyone reads %s" on public.%I', t, t);
    execute format('create policy "Everyone reads %s" on public.%I for select to anon, authenticated using (true)', t, t);

    execute format('drop policy if exists "Admins write %s" on public.%I', t, t);
    execute format(
      'create policy "Admins write %s" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      t, t
    );
  end loop;
end;
$$;
