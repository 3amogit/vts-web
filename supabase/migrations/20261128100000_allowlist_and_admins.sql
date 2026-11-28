-- An "allowed emails" list: a simple way to decide who can use the course,
-- managed from the admin page in the app (/admin/members).
--
-- Also adds an admin flag to profiles. Admins can manage the list and always
-- have access themselves. Nobody can make themselves an admin from the app;
-- it's set once in the Supabase SQL Editor (see docs/membership-setup.md).

alter table public.profiles
  add column is_admin boolean not null default false;
-- (Learners still can only update their display_name; see the first migration.)

create table public.allowed_emails (
  email text primary key check (email = lower(email) and position('@' in email) > 1),
  note text,
  added_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

alter table public.allowed_emails enable row level security;

-- Is the signed-in person an admin?
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select is_admin from public.profiles where id = (select auth.uid())),
    false
  );
$$;

-- Does the signed-in person's (confirmed) email appear on the list, or are
-- they an admin? Returns only true/false, so learners can't read the list.
create function public.has_allowlist_access()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1 from public.allowed_emails
    where email = lower((select auth.jwt()) ->> 'email')
  );
$$;

revoke all on function public.is_admin() from public, anon;
revoke all on function public.has_allowlist_access() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.has_allowlist_access() to authenticated;

revoke all on public.allowed_emails from anon, authenticated;
grant select, insert, update, delete on public.allowed_emails to authenticated;
grant all on public.allowed_emails to service_role;

create policy "Admins can see the allowed emails"
  on public.allowed_emails for select
  to authenticated
  using ((select public.is_admin()));

create policy "Admins can add allowed emails"
  on public.allowed_emails for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "Admins can change allowed emails"
  on public.allowed_emails for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can remove allowed emails"
  on public.allowed_emails for delete
  to authenticated
  using ((select public.is_admin()));
