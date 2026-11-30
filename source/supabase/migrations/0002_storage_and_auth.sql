-- Supabase-specific pieces (storage + auth trigger). Not run in the local
-- PGlite test harness because those schemas only exist on Supabase.

-- New users get a profile row.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name) values (new.id, new.raw_user_meta_data->>'full_name')
  on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Private bucket. Files are only ever served through short-lived signed URLs.
insert into storage.buckets (id, name, public) values ('wedding-files', 'wedding-files', false)
  on conflict (id) do update set public = false;

-- Path convention: <wedding_id>/<area>/<filename>
create policy "wedding files read" on storage.objects for select using (
  bucket_id = 'wedding-files'
  and public.can_read(((storage.foldername(name))[1])::uuid,
        case (storage.foldername(name))[2] when 'contracts' then 'contracts' when 'vision' then 'vision' else 'dashboard' end));
create policy "wedding files write" on storage.objects for insert with check (
  bucket_id = 'wedding-files'
  and public.can_edit(((storage.foldername(name))[1])::uuid,
        case (storage.foldername(name))[2] when 'contracts' then 'contracts' when 'vision' then 'vision' else 'settings' end));
create policy "wedding files delete" on storage.objects for delete using (
  bucket_id = 'wedding-files' and public.member_role(((storage.foldername(name))[1])::uuid) in ('owner','partner'));
