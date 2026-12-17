create schema if not exists extensions;
create extension if not exists pg_trgm with schema extensions;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'researcher' check (role in ('admin','researcher'))
);
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique
);
create table public.sources (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique,
  site_url text not null check (site_url ~ '^https?://'),
  country text not null, language text not null check (language in ('id','en')),
  media_type text not null default 'online',
  status text not null default 'inactive' check (status in ('active','inactive','unsupported')),
  allow_extraction boolean not null default false,
  terms_note text
);
create table public.source_feeds (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.sources(id) on delete cascade,
  feed_url text not null unique check (feed_url ~ '^https?://'),
  type text not null default 'rss' check (type in ('rss','atom','api')),
  category_id uuid references public.categories(id) on delete set null,
  etag text, last_modified text, last_status text
);
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.sources(id) on delete restrict,
  category_id uuid references public.categories(id) on delete set null,
  title text not null check (length(title) between 1 and 500),
  url text not null check (url ~ '^https?://'),
  canonical_url text not null unique,
  excerpt text check (length(excerpt) <= 500),
  author text, image_url text check (image_url ~ '^https?://'),
  language text not null check (language in ('id','en')),
  published_at timestamptz, fetched_at timestamptz not null default now(),
  content_hash text not null,
  body_tsv tsvector, search_vector tsvector,
  status text not null default 'published' check (status in ('published','hidden')),
  unique (source_id, content_hash)
);
create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null,
  kind text not null default 'keyword' check (kind in ('person','institution','place','keyword')),
  unique (slug, kind)
);
create table public.article_tags (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  unique (article_id, tag_id)
);
create table public.topics (
  id uuid primary key default gen_random_uuid(),
  title text not null, slug text not null unique, summary text,
  first_seen_at timestamptz, last_seen_at timestamptz
);
create table public.article_topics (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  score real,
  unique (article_id, topic_id)
);
create table public.sync_logs (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.sources(id) on delete cascade,
  feed_id uuid references public.source_feeds(id) on delete set null,
  started_at timestamptz not null default now(), finished_at timestamptz,
  status text not null default 'running' check (status in ('running','success','partial','failed')),
  found int not null default 0, inserted int not null default 0,
  duplicates int not null default 0, error_message text
);
create table public.saved_articles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  article_id uuid not null references public.articles(id) on delete cascade,
  note text, unique (user_id, article_id)
);
create table public.research_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title text not null, description text
);
create table public.research_articles (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.research_projects(id) on delete cascade,
  article_id uuid not null references public.articles(id) on delete restrict,
  group_name text, note text, event_date date,
  unique (project_id, article_id)
);
create table public.analysis_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  topic_id uuid references public.topics(id) on delete set null,
  project_id uuid references public.research_projects(id) on delete cascade,
  type text not null, result jsonb not null,
  method text not null check (method in ('rule','ai','manual')),
  review_status text not null default 'unverified' check (review_status in ('unverified','reviewed'))
);
create table public.content_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  project_id uuid references public.research_projects(id) on delete set null,
  format text not null, title text not null, body text not null default '',
  source_refs jsonb not null default '[]' check (jsonb_typeof(source_refs) = 'array'),
  verification_notes text,
  status text not null default 'draft' check (status in ('draft','final')),
  check (status <> 'final' or source_refs <> '[]'::jsonb)
);
create table public.app_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique, value jsonb not null
);
