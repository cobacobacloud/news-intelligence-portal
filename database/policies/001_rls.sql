create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;
create function public.owns_project(p uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.research_projects where id = p and user_id = auth.uid()) $$;
create function public.last_sync() returns timestamptz language sql stable security definer set search_path = '' as $$
  select max(finished_at) from public.sync_logs where status in ('success','partial') $$;

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
  -- Data publik: siapa pun membaca (sesuai policy), hanya admin menulis.
  foreach t in array array['categories','sources','source_feeds','articles','tags','article_tags','topics','article_topics','sync_logs','app_settings']
  loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

grant select on public.categories, public.articles, public.tags, public.article_tags, public.topics, public.article_topics to anon;
grant select (id, name, slug, site_url, country, language, media_type, status) on public.sources to anon;

create policy read_all on public.categories for select to anon, authenticated using (true);
create policy read_all on public.tags for select to anon, authenticated using (true);
create policy read_all on public.topics for select to anon, authenticated using (true);
create policy read_active on public.sources for select to anon, authenticated using (status = 'active');
create policy read_published on public.articles for select to anon, authenticated using (status = 'published');
create policy read_published on public.article_tags for select to anon, authenticated
  using (exists (select 1 from public.articles a where a.id = article_id and a.status = 'published'));
create policy read_published on public.article_topics for select to anon, authenticated
  using (exists (select 1 from public.articles a where a.id = article_id and a.status = 'published'));

-- Peran tidak bisa diubah dari aplikasi: hanya kolom display_name yang boleh di-update.
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
create policy read_own on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy update_own on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

grant select, insert, update, delete on public.saved_articles, public.research_projects, public.research_articles,
  public.analysis_results, public.content_drafts to authenticated;
create policy own on public.saved_articles for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own on public.research_projects for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own on public.research_articles for all to authenticated
  using (public.owns_project(project_id)) with check (public.owns_project(project_id));
create policy own on public.analysis_results for all to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid() and (project_id is null or public.owns_project(project_id)));
create policy own on public.content_drafts for all to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid() and (project_id is null or public.owns_project(project_id)));

revoke execute on function public.is_admin(), public.owns_project(uuid), public.last_sync(), public.handle_new_user() from public, anon, authenticated;
grant execute on function public.is_admin(), public.owns_project(uuid) to authenticated, service_role;
grant execute on function public.last_sync() to anon, authenticated, service_role;
