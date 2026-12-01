insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'student-documents',
  'student-documents',
  false,
  5242880,
  array['application/pdf']::text[]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Students read own private documents" on storage.objects;
create policy "Students read own private documents"
on storage.objects for select to authenticated
using (
  bucket_id = 'student-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Students upload own private documents" on storage.objects;
create policy "Students upload own private documents"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'student-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Students update own private documents" on storage.objects;
create policy "Students update own private documents"
on storage.objects for update to authenticated
using (
  bucket_id = 'student-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'student-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Students delete own private documents" on storage.objects;
create policy "Students delete own private documents"
on storage.objects for delete to authenticated
using (
  bucket_id = 'student-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
