create or replace function public.admin_stats() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'khusus admin' using errcode = '42501'; end if;
  return jsonb_build_object('bytes', pg_database_size(current_database()),
    'articles', (select count(*) from public.articles));
end $$;

-- Arsip lama dihapus, kecuali yang dipakai di riset atau disimpan. Minimal 30 hari.
create or replace function public.apply_retention() returns int language plpgsql security definer set search_path = '' as $$
declare keep int; n int;
begin
  select greatest(coalesce((select (value #>> '{}')::int from public.app_settings where key = 'retention_days'), 365), 30) into keep;
  update public.articles set body_tsv = null where body_tsv is not null and fetched_at < now() - interval '90 days';
  delete from public.sync_logs where started_at < now() - interval '30 days';
  delete from public.articles a where a.fetched_at < now() - make_interval(days => keep)
    and not exists (select 1 from public.research_articles r where r.article_id = a.id)
    and not exists (select 1 from public.saved_articles s where s.article_id = a.id);
  get diagnostics n = row_count;
  return n;
end $$;

revoke execute on function public.admin_stats(), public.apply_retention() from public, anon, authenticated;
grant execute on function public.admin_stats() to authenticated;
grant execute on function public.apply_retention() to service_role;
