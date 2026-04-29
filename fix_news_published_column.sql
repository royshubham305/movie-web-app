-- Add 'published' column to news table if it doesn't exist
alter table public.news 
add column if not exists published boolean default true;

-- Update existing rows to be published
update public.news set published = true where published is null;
