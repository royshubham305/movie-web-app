-- Add image_url column to news table
alter table public.news 
add column image_url text;

-- Ensure title column exists (it should, but good to double check or modify if needed)
-- (No action needed if it exists, but if I need to change constraints etc.)
