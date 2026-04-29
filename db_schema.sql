-- Enable RLS (Usually enabled by default, skipping to avoid permission errors)
-- alter table auth.users enable row level security;

-- Profiles table (extends default auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  role text default 'user' check (role in ('admin', 'user')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Trigger to create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'user');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Movies Metadata (Extra data not in TMDB)
create table public.movies_metadata (
  tmdb_id integer primary key,
  box_office_collection text, -- Store as text or JSON (e.g., "100 Cr")
  ott_providers jsonb, -- e.g., [{"name": "Netflix", "url": "..."}]
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Reviews
create table public.reviews (
  id uuid default gen_random_uuid() primary key,
  movie_id integer not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  rating integer check (rating >= 1 and rating <= 10),
  content text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- News / Updates
create table public.news (
  id uuid default gen_random_uuid() primary key,
  movie_id integer, -- Optional, can be general news
  title text not null,
  content text not null,
  image_url text,
  author_id uuid references public.profiles(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies

-- Profiles: Users can read all, update own
alter table public.profiles enable row level security;
create policy "Public profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Movies Metadata: Read public, Write admin only
alter table public.movies_metadata enable row level security;
create policy "Movies metadata is viewable by everyone" on movies_metadata for select using (true);
create policy "Admins can insert/update movies metadata" on movies_metadata for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Reviews: Read public, Create/Update own
alter table public.reviews enable row level security;
create policy "Reviews are viewable by everyone" on reviews for select using (true);
create policy "Users can create reviews" on reviews for insert with check (auth.uid() = user_id);
create policy "Users can update own reviews" on reviews for update using (auth.uid() = user_id);
create policy "Users can delete own reviews" on reviews for delete using (auth.uid() = user_id);

-- News: Read public, Write admin only
alter table public.news enable row level security;
create policy "News is viewable by everyone" on news for select using (true);
create policy "Admins can manage news" on news for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
