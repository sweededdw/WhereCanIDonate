-- 2 of 3: an admin login, so /admin can show and update real reports.
--
-- Run after file 1. Safe to run twice.
--
-- Then, once:
--   1. Authentication > Users > Add user > Create new user: your email and a
--      password, with "Auto confirm user" ticked.
--   2. Authentication > Sign In / Providers: turn off "Allow new users to sign
--      up", so only accounts you create can exist. (Even if someone signs up,
--      they can't see anything: being signed in isn't enough, you have to be
--      in the admins table.)
--   3. Run this, with your email in place of the example, to make yourself
--      an admin:
--
--        insert into public.admins (user_id)
--        select id from auth.users where email = 'you@example.com'
--        on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Admins: the accounts allowed to read and handle what visitors send.
-- No policies on purpose: nothing reads this table through the API. The
-- is_admin() check below reads it with its own rights.
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- True when the signed-in user is in admins.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- Admins can read, update and delete reports and suggestions.
-- ---------------------------------------------------------------------------
grant select, update, delete on public.reports, public.suggestions to authenticated;

drop policy if exists "Admins read reports" on public.reports;
create policy "Admins read reports"
  on public.reports for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins update reports" on public.reports;
create policy "Admins update reports"
  on public.reports for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins delete reports" on public.reports;
create policy "Admins delete reports"
  on public.reports for delete to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins read suggestions" on public.suggestions;
create policy "Admins read suggestions"
  on public.suggestions for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins update suggestions" on public.suggestions;
create policy "Admins update suggestions"
  on public.suggestions for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins delete suggestions" on public.suggestions;
create policy "Admins delete suggestions"
  on public.suggestions for delete to authenticated
  using ((select public.is_admin()));
