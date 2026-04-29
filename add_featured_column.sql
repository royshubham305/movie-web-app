-- Add is_featured column to movies_metadata
alter table public.movies_metadata 
add column is_featured boolean default false;
