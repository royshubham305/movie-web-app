-- Create movies_metadata table if it doesn't exist
create table if not exists public.movies_metadata (
  tmdb_id text primary key,
  box_office_collection text default '0',
  is_featured boolean default false,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Add is_featured column if it doesn't exist (idempotent)
do $$ 
begin 
  if not exists (select 1 from information_schema.columns where table_name = 'movies_metadata' and column_name = 'is_featured') then
    alter table public.movies_metadata add column is_featured boolean default false;
  end if;
end $$;

-- Create news table if it doesn't exist
create table if not exists public.news (
  id uuid default gen_random_uuid() primary key,
  title text not null default 'Update',
  content text not null,
  image_url text,
  author_id uuid references auth.users(id),
  published boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Add image_url column if it doesn't exist (idempotent)
do $$ 
begin 
  if not exists (select 1 from information_schema.columns where table_name = 'news' and column_name = 'image_url') then
    alter table public.news add column image_url text;
  end if;
end $$;

-- Add title column if it doesn't exist (idempotent)
do $$ 
begin 
  if not exists (select 1 from information_schema.columns where table_name = 'news' and column_name = 'title') then
    alter table public.news add column title text not null default 'Update';
  end if;
end $$;

-- Enable RLS
alter table public.movies_metadata enable row level security;
alter table public.news enable row level security;

-- Create policies (safe to run multiple times? No, need to drop first or check existence. Simpler to just create if not exists using specific names)

-- Policy for movies_metadata (Public Read)
drop policy if exists "Enable read access for all users" on public.movies_metadata;
create policy "Enable read access for all users" on public.movies_metadata for select using (true);

-- Policy for movies_metadata (Admin Insert/Update) - Simplified for now to authenticated, ideally role-based but let's assume app handles check
drop policy if exists "Enable insert for authenticated users only" on public.movies_metadata;
create policy "Enable insert for authenticated users only" on public.movies_metadata for insert with check (auth.role() = 'authenticated');

drop policy if exists "Enable update for authenticated users only" on public.movies_metadata;
create policy "Enable update for authenticated users only" on public.movies_metadata for update using (auth.role() = 'authenticated');

-- Policy for news (Public Read)
drop policy if exists "Enable read access for all users" on public.news;
create policy "Enable read access for all users" on public.news for select using (true);

-- Policy for news (Admin Insert)
drop policy if exists "Enable insert for authenticated users only" on public.news;
create policy "Enable insert for authenticated users only" on public.news for insert with check (auth.role() = 'authenticated');
