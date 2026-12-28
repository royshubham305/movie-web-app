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
alter table public.news add column if not exists box_office_source text;
alter table public.news add column if not exists box_office_label text;
alter table public.news add column if not exists ab_verdict text;

update public.news set updated_at = created_at where updated_at is null;
update public.news set published = true where published is null;

-- ============================================================
-- youtube_videos (admin selected AB Reviews videos)
-- ============================================================
create table if not exists public.youtube_videos (
  id uuid default gen_random_uuid() primary key,
  video_id text not null unique,
  title text not null default 'AB Reviews video',
  thumbnail_url text,
  published boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);
alter table public.youtube_videos add column if not exists title text not null default 'AB Reviews video';
alter table public.youtube_videos add column if not exists thumbnail_url text;
alter table public.youtube_videos add column if not exists published boolean default true;
alter table public.youtube_videos add column if not exists updated_at timestamp with time zone default timezone('utc'::text, now());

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


alter table public.youtube_videos enable row level security;
drop policy if exists "Public can view published youtube videos" on public.youtube_videos;
create policy "Public can view published youtube videos" on public.youtube_videos for select using (published = true or auth.role() = 'authenticated');
drop policy if exists "Authenticated can insert youtube videos" on public.youtube_videos;
create policy "Authenticated can insert youtube videos" on public.youtube_videos for insert with check (auth.role() = 'authenticated');
drop policy if exists "Authenticated can update youtube videos" on public.youtube_videos;
create policy "Authenticated can update youtube videos" on public.youtube_videos for update using (auth.role() = 'authenticated');
drop policy if exists "Authenticated can delete youtube videos" on public.youtube_videos;
create policy "Authenticated can delete youtube videos" on public.youtube_videos for delete using (auth.role() = 'authenticated');

-- ============================================================
-- Final AB Reviews Box Office additions
-- ============================================================
alter table public.profiles add column if not exists status text not null default 'active';
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('owner','admin','editor','user'));
alter table public.profiles drop constraint if exists profiles_status_check;
alter table public.profiles add constraint profiles_status_check check (status in ('active','paused'));

alter table public.movies_metadata add column if not exists title text;
alter table public.movies_metadata add column if not exists poster_url text;
alter table public.movies_metadata add column if not exists release_date date;
alter table public.movies_metadata add column if not exists language text;
alter table public.movies_metadata add column if not exists industry text;
alter table public.movies_metadata add column if not exists hero_pinned_at timestamp with time zone;

alter table public.news add column if not exists industry text;
alter table public.news add column if not exists critic_rating numeric;
alter table public.news add column if not exists review_text text;
alter table public.news add column if not exists article_type text;
alter table public.news add column if not exists ott_note text;

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);
insert into public.site_settings (key, value)
values ('welcome_message', '{"draft_message":"Welcome to AB Reviews Box Office. Sourced collections, honest reviews and latest channel videos.","published_message":"Welcome to AB Reviews Box Office. Sourced collections, honest reviews and latest channel videos.","visible":true}'::jsonb)
on conflict (key) do nothing;

create table if not exists public.custom_trending (
  id uuid default gen_random_uuid() primary key,
  tmdb_id text not null,
  category text not null,
  sort_order integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (tmdb_id, category)
);
alter table public.custom_trending add column if not exists sort_order integer not null default 0;

create or replace function public.is_ab_admin()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('owner','admin','editor') and status = 'active'
  );
$$ language sql security definer stable;

alter table public.site_settings enable row level security;
alter table public.custom_trending enable row level security;

drop policy if exists "Public can view site settings" on public.site_settings;
create policy "Public can view site settings" on public.site_settings for select using (true);
drop policy if exists "Admins can manage site settings" on public.site_settings;
create policy "Admins can manage site settings" on public.site_settings for all using (public.is_ab_admin()) with check (public.is_ab_admin());

drop policy if exists "Public can view custom trending" on public.custom_trending;
create policy "Public can view custom trending" on public.custom_trending for select using (true);
drop policy if exists "Admins can manage custom trending" on public.custom_trending;
create policy "Admins can manage custom trending" on public.custom_trending for all using (public.is_ab_admin()) with check (public.is_ab_admin());

-- Replace broad authenticated writes with invite only admin writes.
drop policy if exists "Enable insert for authenticated users only" on public.movies_metadata;
drop policy if exists "Enable update for authenticated users only" on public.movies_metadata;
drop policy if exists "Admins can manage movies metadata" on public.movies_metadata;
create policy "Admins can manage movies metadata" on public.movies_metadata for all using (public.is_ab_admin()) with check (public.is_ab_admin());

drop policy if exists "Enable insert for authenticated users only" on public.news;
drop policy if exists "Enable update for authenticated users only" on public.news;
drop policy if exists "Enable delete for authenticated users only" on public.news;
drop policy if exists "Admins can manage news" on public.news;
create policy "Admins can manage news" on public.news for all using (public.is_ab_admin()) with check (public.is_ab_admin());

drop policy if exists "Authenticated can insert youtube videos" on public.youtube_videos;
drop policy if exists "Authenticated can update youtube videos" on public.youtube_videos;
drop policy if exists "Authenticated can delete youtube videos" on public.youtube_videos;
drop policy if exists "Admins can manage youtube videos" on public.youtube_videos;
create policy "Admins can manage youtube videos" on public.youtube_videos for all using (public.is_ab_admin()) with check (public.is_ab_admin());

-- Owner setup, run once with the owner email after creating that Auth user:
-- update public.profiles set role = 'owner', status = 'active'
-- where id = (select id from auth.users where email = 'owner@example.com');
-- In Supabase Authentication settings, disable public sign ups.
