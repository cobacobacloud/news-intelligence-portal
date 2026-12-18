-- Hasil terbatas pada 1000 teratas agar biaya tidak naik seiring ukuran arsip.
create index if not exists articles_terbit_idx on public.articles (published_at desc nulls last);

create or replace function public.search_articles(
  p_q text default null, p_language text default null, p_country text default null,
  p_source uuid default null, p_category uuid default null,
  p_from date default null, p_to date default null, p_limit int default 10, p_offset int default 0)
returns table (id uuid, title text, url text, excerpt text, published_at timestamptz, source text, total bigint)
language plpgsql stable set search_path = '' as $$
declare
  raw text := nullif(btrim(left(p_q, 200)), '');
  t_from timestamptz := p_from::timestamp at time zone 'Asia/Jakarta';
  t_to timestamptz := (p_to + 1)::timestamp at time zone 'Asia/Jakarta';
  idq tsquery := websearch_to_tsquery('pg_catalog.indonesian', coalesce(raw, ''));
  enq tsquery := websearch_to_tsquery('pg_catalog.english', coalesce(raw, ''));
  lim int := least(greatest(p_limit, 1), 50);
  off int := greatest(p_offset, 0);
begin
  if raw is null then  -- tanpa kata kunci: urut waktu lewat indeks
    return query
    with o as (
      select a.id, a.title, a.url, a.excerpt, a.published_at, s.name as source
      from public.articles a left join public.sources s on s.id = a.source_id
      where a.status = 'published'
        and (p_language is null or a.language = p_language) and (p_country is null or s.country = p_country)
        and (p_source is null or a.source_id = p_source) and (p_category is null or a.category_id = p_category)
        and (t_from is null or coalesce(a.published_at, a.fetched_at) >= t_from)
        and (t_to is null or coalesce(a.published_at, a.fetched_at) < t_to)
      order by coalesce(a.published_at, a.fetched_at) desc, a.id limit 1000)
    select o.*, (select count(*) from o) from o offset off limit lim;
  else  -- dengan kata kunci: urut relevansi, lalu waktu
    return query
    with o as (
      select a.id, a.title, a.url, a.excerpt, a.published_at, s.name as source
      from public.articles a left join public.sources s on s.id = a.source_id
      where a.status = 'published'
        and ((a.language = 'id' and a.search_vector operator(pg_catalog.@@) idq) or (a.language = 'en' and a.search_vector operator(pg_catalog.@@) enq))
        and (p_language is null or a.language = p_language) and (p_country is null or s.country = p_country)
        and (p_source is null or a.source_id = p_source) and (p_category is null or a.category_id = p_category)
        and (t_from is null or coalesce(a.published_at, a.fetched_at) >= t_from)
        and (t_to is null or coalesce(a.published_at, a.fetched_at) < t_to)
      order by pg_catalog.ts_rank(a.search_vector, case a.language when 'id' then idq else enq end) desc,
               coalesce(a.published_at, a.fetched_at) desc, a.id limit 1000)
    select o.*, (select count(*) from o) from o offset off limit lim;
  end if;
end $$;

create or replace function public.daily_counts(p_days int default 7)
returns table (day date, total bigint) language sql stable set search_path = '' as $$
  with r as (select (now() at time zone 'Asia/Jakarta')::date as today, least(greatest(p_days, 1), 31) as n)
  select d::date, count(x.day) from r cross join generate_series(r.today - (r.n - 1), r.today, interval '1 day') d
  left join (
    select (coalesce(a.published_at, a.fetched_at) at time zone 'Asia/Jakarta')::date as day
    from public.articles a, r
    where a.status = 'published'
      and coalesce(a.published_at, a.fetched_at) >= (r.today - (r.n - 1))::timestamp at time zone 'Asia/Jakarta'
  ) x on x.day = d::date
  group by d order by d
$$;
