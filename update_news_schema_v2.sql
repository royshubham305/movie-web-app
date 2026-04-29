-- Add columns for Movie Reports to news table
alter table public.news 
add column if not exists tmdb_id text,
add column if not exists video_key text,
add column if not exists box_office_data jsonb,
add column if not exists rating numeric,
add column if not exists release_date date;

-- Ensure box_office_data is initialized as empty array if null (optional, but handled in app usually)
