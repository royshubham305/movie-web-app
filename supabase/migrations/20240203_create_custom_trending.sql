-- Create table for storing custom trending movies per category
create table if not exists custom_trending (
  id uuid default gen_random_uuid() primary key,
  category text not null, -- 'all', 'bollywood', 'hollywood', 'tollywood'
  tmdb_id text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(category, tmdb_id)
);

-- Add RLS policies
alter table custom_trending enable row level security;

create policy "Public read access"
  on custom_trending for select
  using ( true );

create policy "Admin full access"
  on custom_trending for all
  using ( 
    exists (
      select 1 from profiles
      where profiles.id = auth.uid()
      and profiles.role = 'admin'
    )
  );
