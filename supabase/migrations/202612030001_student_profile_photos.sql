insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'student-avatars',
  'student-avatars',
  false,
  3145728,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.is_published_student_avatar(object_name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public."StudentProfile" as profile
    join public."User" as app_user on app_user.id = profile."userId"
    where app_user."authId"::text = split_part(object_name, '/', 1)
      and profile."profileImagePath" = object_name
      and profile."publicConsent" = true
      and profile."isPublished" = true
  );
$$;

revoke all on function public.is_published_student_avatar(text) from public;
grant execute on function public.is_published_student_avatar(text) to anon, authenticated;

drop policy if exists "Students read their own profile photos" on storage.objects;
create policy "Students read their own profile photos"
on storage.objects for select to authenticated
using (
  bucket_id = 'student-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Published profile photos can be signed" on storage.objects;
create policy "Published profile photos can be signed"
on storage.objects for select to anon, authenticated
using (
  bucket_id = 'student-avatars'
  and public.is_published_student_avatar(name)
);

drop policy if exists "Students upload their own profile photos" on storage.objects;
create policy "Students upload their own profile photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'student-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Students update their own profile photos" on storage.objects;
create policy "Students update their own profile photos"
on storage.objects for update to authenticated
using (
  bucket_id = 'student-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'student-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Students delete their own profile photos" on storage.objects;
create policy "Students delete their own profile photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'student-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
