-- A one-row table for the daily cron to read (web/src/app/api/cron/keepalive).
--
-- Supabase pauses free projects after about a week with too few database
-- queries. Nothing here is private: everyone can read the row, nobody can
-- change it through the API.
--
-- Doesn't depend on files 1 to 3. Safe to run twice.

create table if not exists public.keepalive (
  id smallint primary key default 1 check (id = 1)
);

insert into public.keepalive (id) values (1) on conflict do nothing;

alter table public.keepalive enable row level security;
revoke all on public.keepalive from anon, authenticated;
grant select on public.keepalive to anon, authenticated;

drop policy if exists "Everyone reads keepalive" on public.keepalive;
create policy "Everyone reads keepalive"
  on public.keepalive for select
  to anon, authenticated
  using (true);
