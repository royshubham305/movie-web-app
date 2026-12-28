create table if not exists public.youtube_videos (
  id uuid default gen_random_uuid() primary key,
  video_id text not null unique,
  title text not null default 'AB Reviews video',
  thumbnail_url text,
  published boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);
alter table public.youtube_videos enable row level security;
drop policy if exists "Public can view published youtube videos" on public.youtube_videos;
create policy "Public can view published youtube videos" on public.youtube_videos for select using (published = true or auth.role() = 'authenticated');
drop policy if exists "Authenticated can insert youtube videos" on public.youtube_videos;
create policy "Authenticated can insert youtube videos" on public.youtube_videos for insert with check (auth.role() = 'authenticated');
drop policy if exists "Authenticated can update youtube videos" on public.youtube_videos for update using (auth.role() = 'authenticated');
drop policy if exists "Authenticated can delete youtube videos" on public.youtube_videos for delete using (auth.role() = 'authenticated');
