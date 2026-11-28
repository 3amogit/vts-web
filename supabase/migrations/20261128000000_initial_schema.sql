-- Initial schema for the course app.
--
-- Lesson content lives in files in the repo (content/), so the database only
-- stores things about each learner: their profile, their answers, and how far
-- they have got in each lesson. Lessons are referred to by their "slug"
-- (the file name, e.g. "find-your-idea").
--
-- Row Level Security (RLS) is on for every table, so each learner can only
-- ever read and change their own rows. The same rules protect the future iOS app.

-- ---------------------------------------------------------------------------
-- Profiles: one row per learner, created automatically when they sign up.
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  -- Set to true once someone has paid (Stripe will do this later, using the
  -- server-side secret key). Learners cannot change it themselves.
  has_paid_access boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Learners can read their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Learners can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- API access: signed-in learners can read their profile and edit only their
-- display name, never has_paid_access. Signed-out visitors get nothing.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

-- Create a profile automatically for every new sign-up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Answers: what a learner typed or picked for each step of a lesson.
-- ---------------------------------------------------------------------------
create table public.answers (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  lesson_slug text not null,
  step_id text not null,
  -- Stored as JSON so a step can hold text, a chosen option, a list, etc.
  answer jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_slug, step_id)
);

alter table public.answers enable row level security;

revoke all on public.answers from anon, authenticated;
grant select, insert, update, delete on public.answers to authenticated;

create policy "Learners can read their own answers"
  on public.answers for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learners can add their own answers"
  on public.answers for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Learners can change their own answers"
  on public.answers for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Learners can delete their own answers"
  on public.answers for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Lesson progress: which step a learner is on, and when they finished.
-- ---------------------------------------------------------------------------
create table public.lesson_progress (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  lesson_slug text not null,
  current_step integer not null default 0 check (current_step >= 0),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_slug)
);

alter table public.lesson_progress enable row level security;

revoke all on public.lesson_progress from anon, authenticated;
grant select, insert, update on public.lesson_progress to authenticated;

create policy "Learners can read their own progress"
  on public.lesson_progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learners can add their own progress"
  on public.lesson_progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Learners can change their own progress"
  on public.lesson_progress for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Keep updated_at current on every change.
-- ---------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger answers_set_updated_at
  before update on public.answers
  for each row execute function public.set_updated_at();

create trigger lesson_progress_set_updated_at
  before update on public.lesson_progress
  for each row execute function public.set_updated_at();
