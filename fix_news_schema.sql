-- Add updated_at column to news table if it doesn't exist
alter table public.news 
add column if not exists updated_at timestamp with time zone default timezone('utc'::text, now());

-- Update existing rows to have a value (optional, as default handles it for new ones, but good for existing)
update public.news 
set updated_at = created_at 
where updated_at is null;
