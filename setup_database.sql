-- Full database setup for the movie app.
-- Run this once in the Supabase SQL editor (safe to re-run on existing databases),
-- then run supabase/migrations/20240203_create_custom_trending.sql.

-- ============================================================
-- profiles (admin role check)
-- ============================================================
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  role text not null default 'user' check (role in ('admin', 'user')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles add column if not exists email text;

-- Auto-create a profile for every new auth user
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'user')
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Backfill profiles for existing users
insert into public.profiles (id, email, role)
select id, email, 'user' from auth.users
where id not in (select id from public.profiles)
on conflict (id) do nothing;

-- Promote an account to admin after it has signed up (replace the email):
-- update public.profiles set role = 'admin'
-- where id = (select id from auth.users where email = 'you@example.com');

-- ============================================================
-- movies_metadata (featured flag + extra data not in TMDB)
-- ============================================================
create table if not exists public.movies_metadata (
  tmdb_id text primary key,
  box_office_collection text default '0',
  is_featured boolean default false,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

alter table public.movies_metadata add column if not exists box_office_collection text default '0';
alter table public.movies_metadata add column if not exists is_featured boolean default false;

-- ============================================================
-- news (movie pages + news posts)
-- ============================================================
create table if not exists public.news (
  id uuid default gen_random_uuid() primary key,
  title text not null default 'Update',
  content text not null,
  image_url text,
  author_id uuid references auth.users(id),
  tmdb_id text,
  video_key text,
  box_office_data jsonb default '[]'::jsonb,
  rating numeric,
  release_date date,
  published boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

alter table public.news add column if not exists image_url text;
alter table public.news add column if not exists title text not null default 'Update';
alter table public.news add column if not exists tmdb_id text;
alter table public.news add column if not exists video_key text;
alter table public.news add column if not exists box_office_data jsonb default '[]'::jsonb;
alter table public.news add column if not exists rating numeric;
alter table public.news add column if not exists release_date date;
alter table public.news add column if not exists published boolean default true;
alter table public.news add column if not exists updated_at timestamp with time zone default timezone('utc'::text, now());

update public.news set updated_at = created_at where updated_at is null;
update public.news set published = true where published is null;

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.profiles enable row level security;
alter table public.movies_metadata enable row level security;
alter table public.news enable row level security;

-- profiles: each user can read their own row (server actions read profiles.role)
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);

-- movies_metadata: public read, authenticated write
drop policy if exists "Enable read access for all users" on public.movies_metadata;
create policy "Enable read access for all users" on public.movies_metadata for select using (true);

drop policy if exists "Enable insert for authenticated users only" on public.movies_metadata;
create policy "Enable insert for authenticated users only" on public.movies_metadata for insert with check (auth.role() = 'authenticated');

drop policy if exists "Enable update for authenticated users only" on public.movies_metadata;
create policy "Enable update for authenticated users only" on public.movies_metadata for update using (auth.role() = 'authenticated');

-- news: public read, authenticated write (server actions enforce the admin role)
drop policy if exists "Enable read access for all users" on public.news;
create policy "Enable read access for all users" on public.news for select using (true);

drop policy if exists "Enable insert for authenticated users only" on public.news;
create policy "Enable insert for authenticated users only" on public.news for insert with check (auth.role() = 'authenticated');

drop policy if exists "Enable update for authenticated users only" on public.news;
create policy "Enable update for authenticated users only" on public.news for update using (auth.role() = 'authenticated');

drop policy if exists "Enable delete for authenticated users only" on public.news;
create policy "Enable delete for authenticated users only" on public.news for delete using (auth.role() = 'authenticated');
