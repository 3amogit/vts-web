-- When someone signs up with Google or Apple, their name arrives as
-- "full_name" or "name" rather than our own "display_name". Use whichever is
-- there, keeping just the first name so the dashboard says "Hi Jane".
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  full_name text := coalesce(
    nullif(new.raw_user_meta_data ->> 'display_name', ''),
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'name', '')
  );
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(split_part(trim(full_name), ' ', 1), ''));
  return new;
end;
$$;
