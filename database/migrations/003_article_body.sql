-- Menambahkan indeks isi artikel tanpa menyimpan teks penuhnya.
create function public.set_article_body(p_id uuid, p_text text) returns void language sql set search_path = '' as $$
  update public.articles set body_tsv = pg_catalog.strip(pg_catalog.to_tsvector(
    case language when 'id' then 'pg_catalog.indonesian'::regconfig else 'pg_catalog.english'::regconfig end, p_text))
  where id = p_id $$;
revoke execute on function public.set_article_body(uuid, text) from public, anon, authenticated;
grant execute on function public.set_article_body(uuid, text) to service_role;
