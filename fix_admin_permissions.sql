-- 1. Ensure profiles table exists
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  role text default 'user',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Enable RLS on profiles
alter table public.profiles enable row level security;

-- 3. Allow users to read their own profile
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);

-- 4. Create a trigger to automatically create a profile for new users
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'admin'); -- Defaulting to admin for this development setup
  return new;
end;
$$ language plpgsql security definer;

-- Drop trigger if exists to recreate it
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. Insert profiles for existing users who don't have one
insert into public.profiles (id, role)
select id, 'admin' from auth.users
where id not in (select id from public.profiles)
on conflict (id) do nothing;

-- 6. UPDATE ALL EXISTING PROFILES TO ADMIN (for dev environment)
update public.profiles set role = 'admin';

-- 7. Fix News Table (Missing Published Column)
alter table public.news add column if not exists published boolean default true;
update public.news set published = true where published is null;

-- 8. Fix News Table (Ensure RLS allows insert for admins)
drop policy if exists "Enable insert for authenticated users only" on public.news;
create policy "Enable insert for authenticated users only" on public.news for insert with check (auth.role() = 'authenticated');

drop policy if exists "Enable update for authenticated users only" on public.news;
create policy "Enable update for authenticated users only" on public.news for update using (auth.role() = 'authenticated');

drop policy if exists "Enable delete for authenticated users only" on public.news;
create policy "Enable delete for authenticated users only" on public.news for delete using (auth.role() = 'authenticated');
