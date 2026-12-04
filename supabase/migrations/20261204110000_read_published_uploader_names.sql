create function public.get_published_uploader_names(p_uploader_ids uuid[])
returns table (id uuid, name text)
language sql
stable
security definer
set search_path = ''
as $$
  select profile.id, profile.name
  from public.profiles as profile
  where public.is_active_user()
    and profile.id = any(coalesce(p_uploader_ids, array[]::uuid[]))
    and (
      exists (
        select 1
        from public.media_files
        where uploaded_by = profile.id
          and status = 'published'
      )
      or exists (
        select 1
        from public.documents
        where uploaded_by = profile.id
          and status = 'published'
      )
    );
$$;

revoke all on function public.get_published_uploader_names(uuid[]) from public, anon;
grant execute on function public.get_published_uploader_names(uuid[]) to authenticated;
