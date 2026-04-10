-- Run this in your Supabase SQL Editor to fix the missing columns error
alter table users 
add column if not exists github text,
add column if not exists linkedin text;

-- Sometimes Supabase caches the old schema. 
-- Running this forces the cache to instantly realize the new columns exist.
NOTIFY pgrst, 'reload schema';
