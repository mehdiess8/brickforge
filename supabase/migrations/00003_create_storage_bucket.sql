-- Create thumbnails storage bucket
insert into storage.buckets (id, name, public)
values ('thumbnails', 'thumbnails', true);

-- Allow authenticated users to upload thumbnails to their own folder
create policy "Users can upload own thumbnails"
  on storage.objects for insert
  with check (
    bucket_id = 'thumbnails'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow authenticated users to update their own thumbnails
create policy "Users can update own thumbnails"
  on storage.objects for update
  using (
    bucket_id = 'thumbnails'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow authenticated users to delete their own thumbnails
create policy "Users can delete own thumbnails"
  on storage.objects for delete
  using (
    bucket_id = 'thumbnails'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow public read access to all thumbnails (bucket is public)
create policy "Anyone can read thumbnails"
  on storage.objects for select
  using (bucket_id = 'thumbnails');
