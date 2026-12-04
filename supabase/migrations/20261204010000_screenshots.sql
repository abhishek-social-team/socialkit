-- Social Research Desk: screenshot storage (Phase 6).
--
-- A PRIVATE storage bucket "screenshots". Each user's files live in a folder
-- named after their user id (for example 3f2c.../9a1b....jpg), and the rules
-- below only let a signed-in user see, add, replace or delete files in their
-- OWN folder. JPEG or PNG only, 5 MB maximum per file.
--
-- How to apply: Supabase dashboard > SQL Editor > New query > paste > Run.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('screenshots', 'screenshots', false, 5242880, array['image/jpeg', 'image/png'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Users can view their own screenshots" on storage.objects
  for select to authenticated
  using (bucket_id = 'screenshots' and (storage.foldername(name))[1] = (select auth.uid()::text));

create policy "Users can upload their own screenshots" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'screenshots' and (storage.foldername(name))[1] = (select auth.uid()::text));

create policy "Users can replace their own screenshots" on storage.objects
  for update to authenticated
  using (bucket_id = 'screenshots' and (storage.foldername(name))[1] = (select auth.uid()::text))
  with check (bucket_id = 'screenshots' and (storage.foldername(name))[1] = (select auth.uid()::text));

create policy "Users can delete their own screenshots" on storage.objects
  for delete to authenticated
  using (bucket_id = 'screenshots' and (storage.foldername(name))[1] = (select auth.uid()::text));

-- References keep the screenshot's location in the bucket (not a public link).
alter table public.research_references rename column screenshot_url to screenshot_path;
alter table public.research_references drop constraint if exists research_references_screenshot_url_check;
alter table public.research_references add constraint research_references_screenshot_path_check check (
  screenshot_path is null
  or (
    screenshot_path ~ '^[0-9a-f-]{36}/[A-Za-z0-9_-]{1,100}\.(jpg|png)$'
    and split_part(screenshot_path, '/', 1) = user_id::text
  )
);
