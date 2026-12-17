create function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

do $$
declare t text;
begin
  foreach t in array array['profiles','categories','sources','source_feeds','articles','tags','article_tags','topics',
    'article_topics','sync_logs','saved_articles','research_projects','research_articles','analysis_results','content_drafts','app_settings']
  loop
    execute format('alter table public.%I add column created_at timestamptz not null default now(), add column updated_at timestamptz not null default now()', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- Judul (A) lebih berbobot dari kutipan (B) dan isi (body_tsv, diisi collector).
create function public.articles_search_vector() returns trigger language plpgsql set search_path = '' as $$
declare cfg regconfig := case new.language when 'id' then 'pg_catalog.indonesian' else 'pg_catalog.english' end;
begin
  new.search_vector := setweight(to_tsvector(cfg, new.title), 'A')
    || setweight(to_tsvector(cfg, coalesce(new.excerpt, '')), 'B')
    || coalesce(new.body_tsv, ''::tsvector);
  return new;
end $$;
create trigger articles_search_vector before insert or update of title, excerpt, language, body_tsv
  on public.articles for each row execute function public.articles_search_vector();

create index on public.articles using gin (search_vector);
create index on public.articles using gin (title extensions.gin_trgm_ops);
create index on public.articles (published_at desc);
create index on public.articles (source_id, published_at desc);
create index on public.articles (category_id, published_at desc);
create index on public.source_feeds (source_id);
create index on public.source_feeds (category_id);
create index on public.article_tags (tag_id);
create index on public.article_topics (topic_id);
create index on public.sync_logs (source_id, started_at desc);
create index on public.sync_logs (feed_id);
create index on public.saved_articles (article_id);
create index on public.research_projects (user_id);
create index on public.research_articles (article_id);
create index on public.analysis_results (user_id);
create index on public.analysis_results (topic_id);
create index on public.analysis_results (project_id);
create index on public.content_drafts (user_id);
create index on public.content_drafts (project_id);

-- Profil dibuat otomatis untuk setiap akun.
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin insert into public.profiles (id) values (new.id) on conflict do nothing; return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
insert into public.profiles (id) select id from auth.users on conflict do nothing;
