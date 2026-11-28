-- Who is allowed into the course.
--
-- One row per learner, saying whether they currently have access and where
-- that came from ("circle" today; could be "stripe", "manual", etc. later).
-- The app re-checks the source every so often and updates this row, so a
-- cancelled membership loses access.
--
-- Learners can read their own row but never change it. Only the server
-- (using the secret key) writes here.
create table public.memberships (
  user_id uuid primary key references auth.users (id) on delete cascade,
  source text not null,
  status text not null check (status in ('active', 'inactive')),
  -- The learner's id in the source system (e.g. their Circle member id).
  external_id text,
  -- Free-text note about the last check, handy when looking at the table.
  detail text,
  checked_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.memberships enable row level security;

revoke all on public.memberships from anon, authenticated;
grant select on public.memberships to authenticated;
grant all on public.memberships to service_role;

create policy "Learners can read their own membership"
  on public.memberships for select
  to authenticated
  using ((select auth.uid()) = user_id);

create trigger memberships_set_updated_at
  before update on public.memberships
  for each row execute function public.set_updated_at();
