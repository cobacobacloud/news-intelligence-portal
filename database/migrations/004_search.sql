-- Semua fungsi security invoker: RLS tetap berlaku.
create index if not exists articles_waktu_idx on public.articles ((coalesce(published_at, fetched_at)) desc);

create or replace function public.search_articles(
  p_q text default null, p_language text default null, p_country text default null,
  p_source uuid default null, p_category uuid default null,
  p_from date default null, p_to date default null, p_limit int default 10, p_offset int default 0)
returns table (id uuid, title text, url text, excerpt text, published_at timestamptz, source text, total bigint)
language sql stable set search_path = '' as $$
  with q as (select
    nullif(btrim(left(p_q, 200)), '') as raw,
    websearch_to_tsquery('pg_catalog.indonesian', coalesce(left(p_q, 200), '')) as idq,
    websearch_to_tsquery('pg_catalog.english', coalesce(left(p_q, 200), '')) as enq)
  select a.id, a.title, a.url, a.excerpt, a.published_at, s.name, count(*) over ()
  from public.articles a cross join q left join public.sources s on s.id = a.source_id
  where a.status = 'published'
    and (q.raw is null or (a.language = 'id' and a.search_vector operator(pg_catalog.@@) q.idq)
                       or (a.language = 'en' and a.search_vector operator(pg_catalog.@@) q.enq))
    and (p_language is null or a.language = p_language)
    and (p_country is null or s.country = p_country)
    and (p_source is null or a.source_id = p_source)
    and (p_category is null or a.category_id = p_category)
    and (p_from is null or coalesce(a.published_at, a.fetched_at) >= p_from::timestamp at time zone 'Asia/Jakarta')
    and (p_to is null or coalesce(a.published_at, a.fetched_at) < (p_to + 1)::timestamp at time zone 'Asia/Jakarta')
  order by case when q.raw is null then 0
      else pg_catalog.ts_rank(a.search_vector, case a.language when 'id' then q.idq else q.enq end) end desc,
    coalesce(a.published_at, a.fetched_at) desc, a.id
  limit least(greatest(p_limit, 1), 50) offset greatest(p_offset, 0)
$$;

create or replace function public.daily_counts(p_days int default 7)
returns table (day date, total bigint) language sql stable set search_path = '' as $$
  with d as (select (now() at time zone 'Asia/Jakarta')::date - i as day
             from generate_series(0, least(greatest(p_days, 1), 31) - 1) i)
  select d.day, count(a.id) from d left join public.articles a
    on coalesce(a.published_at, a.fetched_at) >= d.day::timestamp at time zone 'Asia/Jakarta'
   and coalesce(a.published_at, a.fetched_at) < (d.day + 1)::timestamp at time zone 'Asia/Jakarta'
   and a.status = 'published'
  group by d.day order by d.day
$$;

create or replace function public.category_counts()
returns table (name text, total bigint) language sql stable set search_path = '' as $$
  select c.name, count(*) from public.articles a join public.categories c on c.id = a.category_id
  where a.status = 'published' group by c.name order by count(*) desc
$$;

grant execute on function public.search_articles(text,text,text,uuid,uuid,date,date,int,int),
  public.daily_counts(int), public.category_counts() to anon, authenticated;
